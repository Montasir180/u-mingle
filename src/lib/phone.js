// Phone number validation shared by the register and profile forms.
// Accepts common international formats such as "+8801712345678",
// "01712 345678", "(555) 123-4567" and "017.123.4567", but requires
// 7-15 actual digits so whitespace/dash-only input cannot pass.
export function isValidPhone(value) {
  if (typeof value !== "string") {
    return false;
  }

  const phone = value.trim();

  if (!/^\+?[0-9\s().-]{7,20}$/.test(phone)) {
    return false;
  }

  const digits = phone.replace(/\D/g, "");

  return digits.length >= 7 && digits.length <= 15;
}
