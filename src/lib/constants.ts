// Business phone and WhatsApp number (German mobile). WHATSAPP_NUMBER is the
// digits-only form wa.me and tel: links need.
export const WHATSAPP_NUMBER = "4917631147453";
export const PHONE_DISPLAY = "+49 176 31147453";

export function whatsappHref(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
