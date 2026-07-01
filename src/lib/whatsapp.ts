import type { LeadFormValues } from "./validation";

export function buildLeadMessage(values: LeadFormValues): string {
  return [
    "Hi, saya berminat dengan MOVON. Berikut butiran saya:",
    "",
    `Nama Penuh: ${values.fullName}`,
    `Nombor Telefon: ${values.phone}`,
    `Email: ${values.email}`,
    `Alamat Pemasangan: ${values.address}`,
    `Produk Diminati: ${values.product}`,
    `Nama Kontak Kecemasan: ${values.emergencyName}`,
    `Telefon Kontak Kecemasan: ${values.emergencyPhone}`,
    `Hubungan: ${values.relationship}`,
  ].join("\n");
}

export function buildWhatsAppLink(whatsappNumber: string, text: string): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}
