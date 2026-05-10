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

//normalizeTo234

export const normalizeTo234 = (phone) => {
  if (!phone) return ""; // if nothing is passed, return empty
  let clean = phone.replace(/\D/g, ""); // strip out everything that's not a digit

  if (clean.startsWith("234")) return clean.slice(3); // remove country code "234"
  if (clean.startsWith("0")) return clean.slice(1); // remove leading "0"

  return clean; // return the digits as-is if no match
};

//CLEAN AND FORMAT PHONE

export const cleanAndFormatPhone = (input) => {
  const digitsOnly = input.replace(/\D/g, "").slice(0, 11);
  return FormatDisplay(digitsOnly);
};



// VAIDATE LOGIN INPUT


export const validateLoginInput = (input) => {
  const str = (input ?? "").toString().trim();

  const isNumeric = /^\d+$/.test(str);
  const containsLetters = /[a-zA-Z]/.test(str);
  const isEmailFormat = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{1,}$/.test(str);

  // If input contains non-digit chars and is NOT an email candidate -> reject
  // This makes "+234..." or "+234814..." invalid for the mobile-only check.
  if (!isNumeric && !containsLetters && !str.includes("@")) {
    return { valid: false, message: "Input 10 or 11 digit No." };
  }

  if (isNumeric && str.length < 10) {
    return { valid: false, message: "Invalid account No." };
  }

  // numeric & 11 digits must start with 0
  if (isNumeric && str.length === 11 && !str.startsWith("0")) {
    return { valid: false, message: "Invalid mobile or account number" };
  }

  if (isNumeric && str.length > 11) {
    return { valid: false, message: "Invalid mobile or account number" };
  }

  if (containsLetters && !isEmailFormat) {
    return { valid: false, message: "Invalid email address format." };
  }

  return { valid: true };
};


/* FORMAT PASSENTRY MODAL DESCRIPTION TO ACCEPT ARRAY */
export const formatPassEntryDesc = (desc) => {
  if (!desc) return "";
  if (typeof desc === "string") return desc;

  if (desc.parts && Array.isArray(desc.parts)) {
    return desc.parts
      .map((p) => {
        if (typeof p === "string") return p;
        if (p && typeof p === "object") return p.text ?? "";
        return String(p);
      })
      .join("");
  }

  return String(desc);
};
