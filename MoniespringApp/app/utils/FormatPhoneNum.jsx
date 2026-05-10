export const FormatPhoneNum = (num) => {
  const digits = num.replace(/[^\d]/g, "").slice(0, 11);
  const p1 = digits.slice(0, 3);
  const p2 = digits.slice(3, 7);
  const p3 = digits.slice(7, 11);

  if (digits.length <= 3) return p1;
  if (digits.length <= 7) return `${p1} ${p2}`;
  return `${p1} ${p2} ${p3}`;
};
