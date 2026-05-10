export const validateLoginInput = (input) => {
  const isNumeric = /^\d+$/.test(input);
  const containsLetters = /[a-zA-Z]/.test(input);
  const isEmailFormat = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{1,}$/.test(input);

  if (isNumeric && input.length < 10) {
    return { valid: false, message: "Invalid account No." };
  }

  if (containsLetters && !isEmailFormat) {
    return { valid: false, message: "Invalid email address format." };
  }

  return { valid: true };
};
