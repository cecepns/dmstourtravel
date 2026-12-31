export const COMPANY_INFO = {
  name: "PT. DMS TOUR & TRAVEL",
  legalName: "PT. Daanish Mika Salsa",
  subtitle: "Daanish Mika Salsa",
  shortName: "DMS Tours & Travel",
  ppiuNumber: "U.17 Tahun 2022",
  phoneDisplay: "0821-8515-1511",
  whatsappNumber: "6282185151511",
  email: "info@dmstourtravel.com",
  address: "Jl. Jend. Ryacudu (Jalur II Korpri) No. 24D, Kel. Way Dadi, Kec. Sukarame, Kota Bandar Lampung, Lampung",
  sharelokUrl: "https://share.google/JOV0Cs9su804gj0VG",
  operatingHours: "Senin - Sabtu: 08.30 - 17.00 WIB",
  leader: "Drs. H. Agustam Syah, M.IP.",
  background:
    "Perkembangan dunia biro perjalanan wisata yang terus meningkat dari tahun ke tahun menuntut pelayanan yang baik, cepat, dan bervariasi agar para jamaah dan konsumen mendapatkan kenyamanan serta harga yang kompetitif. Melihat antusiasme masyarakat yang terus bertumbuh untuk menunaikan ibadah ke Baitullah di Arab Saudi, PT. Daanish Mika Salsa hadir di bidang jasa, perdagangan, dan transportasi khususnya sektor kepariwisataan dan perjalanan ibadah Umroh serta Haji Khusus.",
  vision:
    "Menjadi penyedia penyelenggara layanan biro wisata, Haji dan Umroh yang profesional, handal, dan terpercaya.",
  missions: [
    "Menyelenggarakan perjalanan wisata, Haji dan Umroh dengan kualitas layanan terbaik serta bersahabat menuju kemabruran.",
    "Mengembangkan wisata, Haji dan Umroh sebagai alternatif perjalanan yang memiliki nilai manfaat ibadah dan mendekatkan diri kepada Allah SWT.",
    "Menjadi biro perjalanan yang berkelanjutan serta menjadi salah satu perusahaan jasa yang bermanfaat dan memiliki nilai kualitas tinggi.",
    "Mengembangkan layanan penjualan tiket guna mendukung bisnis utama perusahaan.",
  ],
};

export const formatCurrency = (amount, currency = "IDR") => {
  const num = Number(amount) || 0;
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(num);
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

export const getImageUrl = (url) => {
  if (!url) return "/images/hero-kaaba.jpg";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads/")) {
    const base = import.meta.env.VITE_BASE_URL || "https://api.kingcreativestudio.my.id/dmstourtravel";
    return `${base}${url}`;
  }
  return url;
};

export const stripHtml = (html) => {
  if (!html) return "";
  return String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
};

export const buildWhatsAppUrl = (message) => {
  const encoded = encodeURIComponent(
    message || "Assalamu'alaikum, saya ingin konsultasi paket Umroh / Haji Khusus PT. DMS Tour & Travel."
  );
  return `https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encoded}`;
};
