if (!global.hcmDb) {
  global.hcmDb = {
    balances: [
      { employeeId: "emp-1", locationId: "NYC", balance: 15, lastUpdated: new Date().toISOString() },
      { employeeId: "emp-1", locationId: "LON", balance: 8, lastUpdated: new Date().toISOString() },
      { employeeId: "emp-2", locationId: "NYC", balance: 12, lastUpdated: new Date().toISOString() }
    ],
    requests: [
      {
        id: "req-init-1",
        employeeId: "emp-1",
        locationId: "NYC",
        days: 2,
        status: "approved",
        timestamp: new Date(Date.now() - 86400000).toISOString()
      }
    ],
    settings: {
      latencyMs: 0,
      forceFailureRate: 0,
      silentWrongMode: false
    }
  };
}

export const hcmDb = global.hcmDb;

export function resetDatabase() {
  hcmDb.balances = [
    { employeeId: "emp-1", locationId: "NYC", balance: 15, lastUpdated: new Date().toISOString() },
    { employeeId: "emp-1", locationId: "LON", balance: 8, lastUpdated: new Date().toISOString() },
    { employeeId: "emp-2", locationId: "NYC", balance: 12, lastUpdated: new Date().toISOString() }
  ];
  hcmDb.requests = [
    {
      id: "req-init-1",
      employeeId: "emp-1",
      locationId: "NYC",
      days: 2,
      status: "approved",
      timestamp: new Date(Date.now() - 86400000).toISOString()
    }
  ];
  hcmDb.settings = {
    latencyMs: 0,
    forceFailureRate: 0,
    silentWrongMode: false
  };
}
