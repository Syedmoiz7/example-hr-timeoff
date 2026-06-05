import { NextResponse } from 'next/server';
import { hcmDb, resetDatabase } from '@/lib/db';

export async function POST(request) {
  try {
    const { action, latency, failureRate, silentWrong, triggerAnniversary } = await request.json();

    if (action === "RESET") {
      resetDatabase();
      return NextResponse.json({ success: true, message: "Database reset to baseline data" });
    }

    if (action === "UPDATE_SETTINGS") {
      hcmDb.settings.latencyMs = latency ?? hcmDb.settings.latencyMs;
      hcmDb.settings.forceFailureRate = failureRate ?? hcmDb.settings.forceFailureRate;
      hcmDb.settings.silentWrongMode = silentWrong ?? hcmDb.settings.silentWrongMode;
      return NextResponse.json({ success: true, settings: hcmDb.settings });
    }

    if (action === "TRIGGER_ANNIVERSARY") {
      const emp1Nyc = hcmDb.balances.find((b) => b.employeeId === "emp-1" && b.locationId === "NYC");
      if (emp1Nyc) {
        emp1Nyc.balance += 5;
        emp1Nyc.lastUpdated = new Date().toISOString();
      }
      return NextResponse.json({ success: true, balances: hcmDb.balances });
    }

    return NextResponse.json({ error: "Action not recognized" }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
