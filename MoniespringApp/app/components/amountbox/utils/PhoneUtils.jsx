//FORMAT PHONE NUMBER 081 4238 7451

export const FormatPhoneNum = (num = "") => {
  if (typeof num !== "string") {
    num = String(num ?? "");
  }

  const digits = num.replace(/[^\d]/g, "").slice(0, 11);
  const p1 = digits.slice(0, 3);
  const p2 = digits.slice(3, 7);
  const p3 = digits.slice(7, 11);

  if (digits.length <= 3) return p1;
  if (digits.length <= 7) return `${p1} ${p2}`;
  return `${p1} ${p2} ${p3}`;
};

export const sanitizePhoneNumber = (value = "") => {
  if (value === null || value === undefined) return "";

  // keep + for non-NG internat numbers temporarily, but mostly work with digits
  let s = String(value).trim();

  // remove spaces, parentheses, dashes, etc — keep only digits and leading +
  s = s.replace(/[^\d+]/g, "");

  // If it starts with +234 or 234 => convert to local 0-prefixed format
  if (/^\+?234/.test(s)) {
    // remove optional + and the country code 234
    let rest = s.replace(/^\+?234/, "");
    // if rest starts with 0 (e.g. +234081...), drop the extra 0
    if (rest.startsWith("0")) rest = rest.slice(1);
    const local = "0" + rest;
    return local.slice(0, 11); // ensure max 11 digits
  }

  // Otherwise strip non-digits and work with digits-only
  let digits = s.replace(/[^\d]/g, "");

  // If it already starts with 0, keep as-is (local)
  if (digits.startsWith("0")) {
    return digits.slice(0, 11);
  }

  // If it's other country code like "00123..." or "+1..." we won't prepend 0.
  // But if it's plain digits that look like 10-digit local (missing leading 0), prepend 0
  if (/^\d{10}$/.test(digits)) {
    return ("0" + digits).slice(0, 11);
  }

  // Fallback: if nothing else, prepend 0 to digits if first char not 0 and digits exist
  if (digits.length > 0 && digits[0] !== "0") {
    return ("0" + digits).slice(0, 11);
  }

  return digits.slice(0, 11);
};

//DetectServiceProvider

export const DetectServiceProvider = (inputValue, serviceProviders) => {
  const digitsOnly = inputValue.replace(/[^\d]/g, "").slice(0, 11);

  if (!Array.isArray(serviceProviders)) return null;

  const detectNetwork = (prefix) => {
    return serviceProviders.find((provider) =>
      (provider.prefixes || []).includes(prefix)
    );
  };

  if (digitsOnly.length === 11) {
    const prefix4 = digitsOnly.slice(0, 4);
    const prefix5 = digitsOnly.slice(0, 5);
    return detectNetwork(prefix5) || detectNetwork(prefix4) || null;
  }

  return null;
};

export function AmountFormat(amount) {
  if (amount === null || amount === undefined || amount === "") return "";

  const num = parseFloat(String(amount).replace(/,/g, ""));
  if (isNaN(num)) return "";

  return num.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

//PRICE FORMAT NO .00

export function PriceFormat(amount) {
  if (amount === null || amount === undefined || amount === "") return "";

  const num = parseFloat(String(amount).replace(/,/g, ""));
  if (isNaN(num)) return "";

  // only commas, no decimals
  return num.toLocaleString("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

// calculate springcash aka cashback

export const calculateSpringCash = (amount) => {
  const numericAmount = Number(amount);
  if (Number.isNaN(numericAmount) || numericAmount <= 0) return 0;
  // 1% cashback, rounded to 2 decimal places
  return Number((numericAmount * 0.01).toFixed(2));
};



export const isPhoneValidLocal = (phone) => {
  if (!phone) return false;
  const digitsOnly = phone.toString().replace(/[^\d]/g, "");
  // keep simple rule or use fuller prefix-based rule if you prefer
  return digitsOnly.length >= 11;
};
