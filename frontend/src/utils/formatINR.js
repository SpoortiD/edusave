/**
 * Formats a numeric value in Indian Rupees (INR) using en-IN grouping.
 */
export function formatINR(amount, options = {}) {
  const { decimals = 2 } = options;
  const num = Number(amount || 0);
  if (Number.isNaN(num)) return '₹0.00';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function formatINRCompact(amount) {
  return formatINR(amount, { decimals: 0 });
}
