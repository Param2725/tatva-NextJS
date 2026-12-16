/** Business facts used across the site. Change them here, not in components. */
export const site = {
  url: (process.env.SITE_URL ?? "https://tatvaconsultancy.in").replace(/\/$/, ""),
  name: "Tatva Consultancy",
  legalName: "Tatva Registration & Certification Services Pvt. Ltd.",
  founder: "Bharat Prajapati",
  foundedYear: 2016,
  phone: { display: "+91 98253 10954", href: "tel:+919825310954", whatsapp: "919825310954" },
  email: "info@tatvaconsultancy.in",
  supportEmail: "helpmsme@gmail.com",
  address:
    "10th Floor, I-Square Corporate Park, 1007, Science City Rd, nr. Shukan Mall, Panchamrut Bunglows II, Sola, Ahmedabad, Gujarat 380060",
  mapUrl: "https://maps.app.goo.gl/Z2TjydDZhWUBLQxS6",
  hours: "Monday to Saturday, 9:00 AM to 6:30 PM",
  /** Read from the Google Maps listing. Update the date when you update the figures. */
  google: { rating: 4.8, reviewCount: 111, checkedOn: "December 2026" },
  social: {
    YouTube: "https://www.youtube.com/@tatvaconsultancy1295",
    Twitter: "https://twitter.com/TatvaConsultan",
    Facebook: "https://www.facebook.com/profile.php?id=100011339424566",
    Instagram: "https://www.instagram.com/tatvaconsultancy1/",
  },
} as const;

export function whatsappUrl(message?: string) {
  const base = `https://wa.me/${site.phone.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
