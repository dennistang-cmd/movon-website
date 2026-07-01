export interface LeadFormValues {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  product: string;
  emergencyName: string;
  emergencyPhone: string;
  relationship: string;
}

export type LeadFormErrors = Partial<Record<keyof LeadFormValues, string>>;

const MY_PHONE_REGEX = /^(?:60|0)1[0-46-9][0-9]{7,8}$/;

function stripPhoneFormatting(raw: string): string {
  return raw.replace(/[\s-]/g, "").replace(/^\+/, "");
}

export function normalizePhone(raw: string): string {
  const digits = stripPhoneFormatting(raw);
  if (digits.startsWith("0")) {
    return `60${digits.slice(1)}`;
  }
  return digits;
}

export function isMalaysianPhone(raw: string): boolean {
  const digits = stripPhoneFormatting(raw);
  if (!/^\d+$/.test(digits)) return false;
  return MY_PHONE_REGEX.test(digits);
}

const REQUIRED_FIELDS: (keyof LeadFormValues)[] = [
  "fullName",
  "phone",
  "email",
  "address",
  "product",
  "emergencyName",
  "emergencyPhone",
  "relationship",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLeadForm(values: LeadFormValues): LeadFormErrors {
  const errors: LeadFormErrors = {};

  for (const field of REQUIRED_FIELDS) {
    if (!values[field] || !values[field].trim()) {
      errors[field] = "This field is required";
    }
  }

  if (values.email && !EMAIL_REGEX.test(values.email)) {
    errors.email = "Enter a valid email address";
  }

  if (values.phone && !isMalaysianPhone(values.phone)) {
    errors.phone = "Enter a valid Malaysia phone number (60XXXXXXXXX)";
  }

  if (values.emergencyPhone && !isMalaysianPhone(values.emergencyPhone)) {
    errors.emergencyPhone = "Enter a valid Malaysia phone number (60XXXXXXXXX)";
  }

  if (
    values.phone &&
    values.emergencyPhone &&
    isMalaysianPhone(values.phone) &&
    isMalaysianPhone(values.emergencyPhone) &&
    normalizePhone(values.phone) === normalizePhone(values.emergencyPhone)
  ) {
    errors.emergencyPhone = "Emergency contact phone cannot be the same as your phone number";
  }

  return errors;
}
