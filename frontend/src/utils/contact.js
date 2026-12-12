export function normalizeIndianDigits(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function formatTelHref(raw) {
  const intl = normalizeIndianDigits(raw);
  return intl ? `tel:+${intl}` : '';
}

export function formatWaHref(raw, text = '') {
  const intl = normalizeIndianDigits(raw);
  if (!intl) return '';
  const base = `https://wa.me/${intl}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function getShowroomContacts(showroom = {}) {
  const phonePrimary = showroom.phonePrimary || '98657 50184';
  const phoneSecondary = showroom.phoneSecondary || '97860 00515';
  const email = showroom.email || 'newindiamotors2026@gmail.com';
  const waPrimaryRaw = showroom.whatsappNumber || phonePrimary;

  return {
    phonePrimary,
    phoneSecondary,
    telPrimary: formatTelHref(phonePrimary),
    telSecondary: formatTelHref(phoneSecondary),
    waPrimaryRaw,
    waSecondaryRaw: phoneSecondary,
    email,
  };
}
