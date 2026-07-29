// Test data generation helpers

export function generateTestAccount() {
  return {
    name: `Test Account ${Date.now()}`,
    balance: '1000.00',
    offbudget: false,
  };
}

export function generateTestTransaction() {
  return {
    payee: `Test Payee ${Date.now()}`,
    amount: '-50.00',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
  };
}

export function generateTestCategory() {
  return {
    name: `Test Category ${Date.now()}`,
    budgeted: '100.00',
  };
}

export function generateTestGroup() {
  return {
    name: `Test Group ${Date.now()}`,
  };
}