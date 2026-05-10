// CalculateSpring.js
export const calculateSpringCash = (amount) => {
  const numericAmount = Number(amount);
  if (!numericAmount || isNaN(numericAmount)) return 0;
  return numericAmount * 0.01;
};
