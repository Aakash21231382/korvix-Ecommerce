/**
 * formatCurrency — formats a number as Indian Rupees
 * formatCurrency(4999)        → "₹4,999"
 * formatCurrency(129900)      → "₹1,29,900"
 * formatCurrency(4999, false) → "4,999"  (no symbol)
 */
export const formatCurrency = (amount, withSymbol = true) => {
  if (amount == null || isNaN(amount)) return withSymbol ? '₹0' : '0';
  const formatted = Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return withSymbol ? `₹${formatted}` : formatted;
};

/**
 * formatDiscount — calculates discount percentage
 * formatDiscount(5999, 4999) → "17% off"
 */
export const formatDiscount = (mrp, sellingPrice) => {
  if (!mrp || !sellingPrice || mrp <= sellingPrice) return null;
  const pct = Math.round(((mrp - sellingPrice) / mrp) * 100);
  return `${pct}% off`;
};

/**
 * formatSavings — calculates saved amount
 * formatSavings(5999, 4999) → "₹1,000"
 */
export const formatSavings = (mrp, sellingPrice) => {
  if (!mrp || !sellingPrice || mrp <= sellingPrice) return null;
  return formatCurrency(mrp - sellingPrice);
};
