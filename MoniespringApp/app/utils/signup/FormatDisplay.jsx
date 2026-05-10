// utils/FormatPhoneNum.js

export const FormatDisplay = (input) => {
  const digits = input.replace(/\D/g, "").slice(0, 11);
  const parts = [];

  if (digits.length <= 4) {
    parts.push(digits);
  } else if (digits.length <= 7) {
    parts.push(digits.slice(0, 4), digits.slice(4));
  } else {
    parts.push(digits.slice(0, 4), digits.slice(4, 7), digits.slice(7));
  }

  return parts.join(" ");
};
