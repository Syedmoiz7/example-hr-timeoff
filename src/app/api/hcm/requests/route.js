import { NextResponse } from 'next/server';
import { hcmDb } from '@/lib/db';

export async function GET() {
  return NextResponse.json(hcmDb.requests);
}

export async function POST(request) {
  try {
    const { action, id, employeeId, locationId, days } = await request.json();

    if (hcmDb.settings.latencyMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, hcmDb.settings.latencyMs));
    }

    if (Math.random() < hcmDb.settings.forceFailureRate) {
      return NextResponse.json({ error: "HCM mutation failed (simulated)" }, { status: 500 });
    }

    if (action === "SUBMIT") {
      const balanceObj = hcmDb.balances.find(
        (b) => b.employeeId === employeeId && b.locationId === locationId
      );

      if (!balanceObj) {
        return NextResponse.json({ error: "Dimension combination invalid" }, { status: 400 });
      }

      if (balanceObj.balance < days) {
        return NextResponse.json({ error: "Insufficient balance in HCM system" }, { status: 400 });
      }

      balanceObj.balance -= days;
      balanceObj.lastUpdated = new Date().toISOString();

      const newRequest = {
        id: `req-${Date.now()}`,
        employeeId,
        locationId,
        days,
        status: "pending",
        timestamp: new Date().toISOString()
      };

      hcmDb.requests.push(newRequest);
      return NextResponse.json({ success: true, request: newRequest });
    }

    if (action === "APPROVE" || action === "DENY") {
      const requestObj = hcmDb.requests.find((r) => r.id === id);
      if (!requestObj) {
        return NextResponse.json({ error: "Request not found" }, { status: 404 });
      }

      if (requestObj.status !== "pending") {
        return NextResponse.json({ error: "Request already actioned" }, { status: 400 });
      }

      if (action === "APPROVE") {
        requestObj.status = "approved";
      } else {
        requestObj.status = "denied";
        const balanceObj = hcmDb.balances.find(
          (b) => b.employeeId === requestObj.employeeId && b.locationId === requestObj.locationId
        );
        if (balanceObj) {
          balanceObj.balance += requestObj.days;
          balanceObj.lastUpdated = new Date().toISOString();
        }
      }

      return NextResponse.json({ success: true, request: requestObj });
    }

    return NextResponse.json({ error: "Invalid action parameter" }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
