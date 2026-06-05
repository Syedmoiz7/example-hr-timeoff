import { NextResponse } from 'next/server';
import { hcmDb } from '@/lib/db';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get('employeeId');
  const locationId = searchParams.get('locationId');

  if (hcmDb.settings.latencyMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, hcmDb.settings.latencyMs));
  }

  if (Math.random() < hcmDb.settings.forceFailureRate) {
    return NextResponse.json({ error: "HCM gateway error: connection timeout" }, { status: 504 });
  }

  if (hcmDb.settings.silentWrongMode) {
    return NextResponse.json([
      { employeeId: "emp-1", locationId: "NYC", balance: 99, lastUpdated: new Date().toISOString() },
      { employeeId: "emp-1", locationId: "LON", balance: 1, lastUpdated: new Date().toISOString() }
    ]);
  }

  if (employeeId && locationId) {
    const record = hcmDb.balances.find(
      (b) => b.employeeId === employeeId && b.locationId === locationId
    );
    if (!record) {
      return NextResponse.json({ error: "No records found matching query params" }, { status: 404 });
    }
    return NextResponse.json(record);
  }

  return NextResponse.json(hcmDb.balances);
}
