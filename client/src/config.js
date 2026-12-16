// Edit these to match your institution. They appear on the ID cards and the login page.
export const INSTITUTION = {
  name: 'EduSphere College',
  tagline: 'of Arts, Science & Technology',
  address: 'Tamil Nadu, India',
  phone: '+91 00000 00000',
  website: 'www.example.edu',
  // ID cards are valid for this many years from the admission date
  cardValidityYears: 4,
};

// The QR code on every ID card opens <PUBLIC_URL>/verify/<student id>.
// On localhost phones cannot open it. When you deploy, set VITE_PUBLIC_URL in client/.env to your real address.
export const PUBLIC_URL = (import.meta.env.VITE_PUBLIC_URL || window.location.origin).replace(/\/$/, '');
