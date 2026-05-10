export const BLOCKED_PINS = new Set(["0000", "1234", "1111", "4321"]);

export const isAllSame = (pinStr) => {
  if (!pinStr) return false;
  return /^(.)\1+$/.test(pinStr);
};

export const isConsecutive = (pinStr) => {
  if (!/^\d+$/.test(pinStr)) return false;
  const nums = pinStr.split("").map(Number);
  let asc = true;
  let desc = true;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] !== nums[i - 1] + 1) asc = false;
    if (nums[i] !== nums[i - 1] - 1) desc = false;
  }
  return asc || desc;
};

/**
 * validatePin(pinStr, codeLength = 4)
 * returns { valid: boolean, reason?: string, message?: string }
 */
export function validatePin(pinStr, codeLength = 4) {
  if (typeof pinStr !== "string") pinStr = String(pinStr ?? "");

  if (!/^\d+$/.test(pinStr)) {
    return {
      valid: false,
      reason: "non_digit",
      message: "PIN must contain only numbers.",
    };
  }

  if (pinStr.length !== codeLength) {
    return {
      valid: false,
      reason: "length",
      message: `PIN must be exactly ${codeLength} digits.`,
    };
  }

  if (isAllSame(pinStr)) {
    return {
      valid: false,
      reason: "repeated",
      message: "PIN contains repeated numbers",
    };
  }

  if (isConsecutive(pinStr)) {
    return {
      valid: false,
      reason: "consecutive",
      message: "PIN contains consecutive numbers",
    };
  }

  if (BLOCKED_PINS.has(pinStr)) {
    return {
      valid: false,
      reason: "blocked",
      message: "This PIN is too common.",
    };
  }

  return { valid: true, reason: "ok", message: "" };
}
