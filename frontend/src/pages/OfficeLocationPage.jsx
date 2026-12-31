import { MapPin, ExternalLink, Copy, Clock, Phone, Navigation, Building } from "lucide-react";
import toast from "react-hot-toast";
import { COMPANY_INFO } from "@/utils/format";
import { useSiteSettings } from "@/context/SettingsContext";

export default function OfficeLocationPage() {
  const { settings, getWhatsAppUrl } = useSiteSettings();
  const officeAddress = settings.office_address || COMPANY_INFO.address;
  const sharelokUrl = settings.sharelok_url || COMPANY_INFO.sharelokUrl;
  const mapsEmbedUrl =
    settings.maps_embed_url ||
    `https://maps.google.com/maps?q=${encodeURIComponent(officeAddress)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${COMPANY_INFO.name} - ${officeAddress}`);
      toast.success("Alamat kantor berhasil disalin!");
    } catch {
      toast.error("Gagal menyalin alamat.");
    }
  };

  return (
    <div>
      {/* Banner with Animated Background */}
      <section className="relative bg-emerald-950 py-16 text-white overflow-hidden">
        <img
          src="/images/jamaah-bimbingan.jpg"
          alt="Kantor PT. DMS Tour & Travel"
          className="absolute inset-0 w-full h-full object-cover opacity-35 animate-kenburns"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/75 to-emerald-950/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
            Lokasi Resmi &amp; Sharelok
          </span>
          <h1 className="font-bold text-3xl sm:text-5xl mt-2">
            Alamat Kantor Kami
          </h1>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Info Card */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 sm:p-7 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <img
                src="/logo.png"
                alt={COMPANY_INFO.shortName}
                className="w-14 h-14 rounded-full border border-emerald-200 p-0.5 object-contain"
              />
              <div>
                <h2 className="font-display font-bold text-lg text-emerald-950">
                  {COMPANY_INFO.name}
                </h2>
                <p className="text-xs font-semibold text-gold-600 uppercase tracking-wider">
                  {COMPANY_INFO.subtitle}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-emerald-950">Alamat Kantor Pusat</p>
                  <p className="mt-0.5 leading-relaxed">{officeAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-emerald-950">Legalitas &amp; Pimpinan</p>
                  <p className="mt-0.5">Izin PPIU: <strong>{COMPANY_INFO.ppiuNumber}</strong></p>
                  <p className="text-xs text-slate-500 mt-0.5">{COMPANY_INFO.leader}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-emerald-950">Telepon &amp; WhatsApp Resmi</p>
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 font-semibold hover:underline"
                  >
                    {settings.phone_display || COMPANY_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-emerald-950">Jam Operasional</p>
                  <p className="mt-0.5">{COMPANY_INFO.operatingHours}</p>
                </div>
              </div>
            </div>

            {/* Sharelok Buttons */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <a
                href={sharelokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-900 text-white font-semibold hover:bg-emerald-800 transition-colors shadow-md"
              >
                <Navigation className="w-4 h-4" />
                <span>Buka Sharelok Google Maps</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-emerald-200 text-emerald-900 font-semibold text-sm hover:bg-emerald-50 transition-colors"
              >
                <Copy className="w-4 h-4" />
                <span>Salin Alamat Lengkap</span>
              </button>
            </div>
          </div>

          {/* Interactive Map Embed */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-emerald-100 shadow-sm overflow-hidden">
            <div className="p-4 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950">
                <MapPin className="w-4 h-4 text-gold-600" />
                <span>Peta Lokasi — DMS Tours &amp; Travel (Bandar Lampung)</span>
              </div>
              <a
                href={sharelokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
              >
                <span>Buka Aplikasi Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="w-full h-[420px] sm:h-[480px] bg-slate-100">
              <iframe
                title="Peta Kantor PT. DMS Tour & Travel"
                src={mapsEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
