export function formatAmountWithCommas(amount) {
  if (!amount) return "";
  const num = parseInt(amount.replace(/,/g, ""), 10);
  if (isNaN(num)) return "";
  return num.toLocaleString();
}
