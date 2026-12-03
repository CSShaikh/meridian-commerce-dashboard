export const API_BASE = (import.meta.env.VITE_API_BASE || `${import.meta.env.BASE_URL}api`).replace(/\/$/, '');
export const ENDPOINTS = {
  summary: `${API_BASE}/summary.json`,
  transactions: `${API_BASE}/transactions.json`,
};

async function getJson(url) {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Request failed (${response.status}) for ${url}`);
  const contentType = response.headers.get('content-type') || '';
  const payload = await response.json().catch(() => {
    throw new Error(`The server returned invalid JSON for ${url}`);
  });
  if (contentType && !contentType.includes('application/json') && typeof payload !== 'object') {
    throw new Error(`Unexpected response from ${url}`);
  }
  return payload;
}

function validateSummary(summary) {
  const keys = ['revenue', 'orders', 'paidOrders', 'averageOrderValue'];
  if (!summary || typeof summary !== 'object' || !keys.every(key => Number.isFinite(Number(summary[key])))) {
    throw new Error('The summary response is missing required numeric fields.');
  }
  return summary;
}
function validateTransactions(payload) {
  if (!payload || !Array.isArray(payload.transactions)) throw new Error('The transactions response must contain a transactions array.');
  const valid = payload.transactions.every(row =>
    row && typeof row.id === 'string' && typeof row.date === 'string' &&
    typeof row.product === 'string' && ['Paid','Pending','Refunded'].includes(row.status) &&
    ['quantity','unitPrice','total'].every(key => Number.isFinite(Number(row[key])))
  );
  if (!valid) throw new Error('One or more transaction records have an invalid shape.');
  return payload.transactions;
}

export async function fetchDashboardData() {
  const [summaryPayload, transactionsPayload] = await Promise.all([
    getJson(ENDPOINTS.summary), getJson(ENDPOINTS.transactions),
  ]);
  return {
    summary: validateSummary(summaryPayload),
    transactions: validateTransactions(transactionsPayload),
  };
}
