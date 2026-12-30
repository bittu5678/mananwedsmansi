export interface CountryCodeOption {
  code: string;
  label: string;
}

// Purani list me kuch aur desh add kiye hain
export const COUNTRY_CODES: CountryCodeOption[] = [
  { code: "+91", label: "India (+91)" },
  { code: "+1", label: "US / Canada (+1)" },
  { code: "+44", label: "United Kingdom (+44)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+61", label: "Australia (+61)" },
  { code: "+65", label: "Singapore (+65)" },
  { code: "+49", label: "Germany (+49)" },
  { code: "+33", label: "France (+33)" },
  { code: "+81", label: "Japan (+81)" },
  { code: "+64", label: "New Zealand (+64)" },
  { code: "+966", label: "Saudi Arabia (+966)" },
  { code: "+974", label: "Qatar (+974)" },
  { code: "+968", label: "Oman (+968)" },
  { code: "+60", label: "Malaysia (+60)" },
  { code: "+977", label: "Nepal (+977)" },
  { code: "+94", label: "Sri Lanka (+94)" },
  { code: "+880", label: "Bangladesh (+880)" },
  { code: "+92", label: "Pakistan (+92)" },
  { code: "+39", label: "Italy (+39)" },
  { code: "+34", label: "Spain (+34)" },
  { code: "+31", label: "Netherlands (+31)" },
  { code: "+41", label: "Switzerland (+41)" },
  { code: "+27", label: "South Africa (+27)" },
  { code: "+254", label: "Kenya (+254)" },
  { code: "+234", label: "Nigeria (+234)" },
  { code: "+55", label: "Brazil (+55)" },
  { code: "+52", label: "Mexico (+52)" },
  { code: "+62", label: "Indonesia (+62)" },
  { code: "+63", label: "Philippines (+63)" },
  { code: "+66", label: "Thailand (+66)" },
  { code: "+84", label: "Vietnam (+84)" },
  { code: "+90", label: "Turkey (+90)" },
  { code: "+7", label: "Russia (+7)" },
];

export type PhoneValidationResult =
  | {
      ok: true;
      countryCode: string;
      localDigits: string;
      e164Digits: string;
      displayNumber: string;
      formattedDisplay: string; // Naya format: +91 98765 43210
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Validates a country code (+1..+9999) and local WhatsApp number, and formats
 * them into digits-only E.164 format required by https://wa.me/<number>.
 */
export function validateAndFormatWhatsAppNumber(
  countryCode: string,
  localNumber: string,
  fieldLabel: string
): PhoneValidationResult {
  const trimmedCode = countryCode.trim();
  
  // Country code validation
  if (!/^\+\d{1,4}$/.test(trimmedCode) || /^\+0+$/.test(trimmedCode)) {
    return {
      ok: false,
      error: `Please select or enter a valid country code for ${fieldLabel} (e.g. +91).`,
    };
  }

  // Local number empty check
  const trimmedRaw = localNumber.trim();
  if (!trimmedRaw) {
    return {
      ok: false,
      error: `Please enter a valid ${fieldLabel} (6 to 15 digits).`,
    };
  }

  if (trimmedRaw.includes("+")) {
    return {
      ok: false,
      error: `Enter the ${fieldLabel} without '+' or country code — use the country code dropdown.`,
    };
  }

  // Remove spaces, dashes, brackets, etc.
  const strippedSeparators = trimmedRaw.replace(/[\s\-().]/g, "");
  if (!/^\d+$/.test(strippedSeparators)) {
    return {
      ok: false,
      error: `Please enter digits only for ${fieldLabel} (spaces or dashes are okay).`,
    };
  }

  // Leading zeros remove karna
  const localDigits = strippedSeparators.replace(/^0+/, "");
  if (!/^\d{6,15}$/.test(localDigits)) {
    return {
      ok: false,
      error: `Please enter a valid 6 to 15 digit ${fieldLabel}.`,
    };
  }

  // E.164 Format
  const countryDigits = trimmedCode.slice(1);
  const e164Digits = `${countryDigits}${localDigits}`;
  
  if (e164Digits.length < 7 || e164Digits.length > 15) {
    return {
      ok: false,
      error: `The full ${fieldLabel} with country code must be between 7 and 15 digits.`,
    };
  }

  // Ek sundar display format banate hain (Jaise: +91 98765 43210)
  const formattedDisplay = `${trimmedCode} ${localDigits.slice(0, 5)} ${localDigits.slice(5)}`.trim();

  return {
    ok: true,
    countryCode: trimmedCode,
    localDigits,
    e164Digits,
    displayNumber: `+${e164Digits}`,
    formattedDisplay,
  };
}

// WhatsApp Message me emojis aur clean formatting add ki hai
export function buildWeddingWishMessage(params: {
  guestName: string;
  coupleLabel: string;
  wish: string;
}): string {
  const cleanName = params.guestName.trim().replace(/\s+/g, " ");
  const cleanCouple = params.coupleLabel.trim();
  const cleanWish = params.wish.trim();
  
  return `✨ *Hello! I am ${cleanName}.*\n\n💍 *My wishes for ${cleanCouple}:*\n"${cleanWish}"\n\n🙏 Wishing you a lifetime of happiness and togetherness!`;
}

export function buildWhatsAppClickToChatUrl(
  recipientE164Digits: string,
  message: string
): string {
  const digitsOnly = recipientE164Digits.replace(/\D/g, "");
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
}

/**
 * Helper: Ek phone number ko directly WhatsApp format me convert karne ke liye
 */
export function formatPhoneForDisplay(countryCode: string, localNumber: string): string {
  const cleanLocal = localNumber.replace(/\D/g, "");
  if (!cleanLocal) return "";
  return `${countryCode} ${cleanLocal}`;
}