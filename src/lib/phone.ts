// Turns a Nigerian number (080…, +234 80…) into the digits WhatsApp links need (23480…).
export function internationalNumber(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  if (digits.startsWith("0")) return `234${digits.slice(1)}`;
  // "+234 (0) 80…" has a spare zero after the country code.
  return digits.replace(/^2340/, "234");
}

export function whatsappUrl(phone: string, message: string) {
  return `https://wa.me/${internationalNumber(phone)}?text=${encodeURIComponent(message)}`;
}
