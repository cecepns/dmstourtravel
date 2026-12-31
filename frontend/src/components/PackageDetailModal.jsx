import { X, CheckCircle2, Calendar, Plane, Building2, MapPin, MessageCircle, Star } from "lucide-react";
import { formatCurrency, formatDate, getImageUrl, buildWhatsAppUrl } from "@/utils/format";

export default function PackageDetailModal({ pkg, onClose }) {
  if (!pkg) return null;

  const facilities = (pkg.facilities || "")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

  const itinerary = (pkg.itinerary || "")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

  const waMessage = `Assalamu'alaikum PT. DMS Tour & Travel, saya tertarik mendaftar/konsultasi paket "${pkg.title}" (Keberangkatan ${formatDate(pkg.departure_date)}). Mohon informasi lengkapnya.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-emerald-100">
        {/* Header Image */}
        <div className="relative h-56 sm:h-64 bg-emerald-950">
          <img
            src={getImageUrl(pkg.image_url)}
            alt={pkg.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-slate-800 hover:bg-white shadow"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-5 right-5 text-white">
            {pkg.badge && (
              <span className="inline-block px-3 py-1 rounded-full bg-gold-500 text-xs font-bold mb-2">
                {pkg.badge}
              </span>
            )}
            <h2 className="font-display font-bold text-2xl sm:text-3xl leading-snug">
              {pkg.title}
            </h2>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Price Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
              <p className="text-xs text-emerald-700 font-medium">Kamar Quad (Sekamar 4)</p>
              <p className="text-lg font-bold text-emerald-950 mt-0.5">
                {formatCurrency(pkg.price_quad, pkg.currency)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
              <p className="text-xs text-emerald-700 font-medium">Kamar Triple (Sekamar 3)</p>
              <p className="text-lg font-bold text-emerald-950 mt-0.5">
                {formatCurrency(pkg.price_triple, pkg.currency)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
              <p className="text-xs text-emerald-700 font-medium">Kamar Double (Sekamar 2)</p>
              <p className="text-lg font-bold text-emerald-950 mt-0.5">
                {formatCurrency(pkg.price_double, pkg.currency)}
              </p>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Tanggal Keberangkatan</p>
                <p className="font-semibold text-slate-800">{formatDate(pkg.departure_date)} ({pkg.duration_days} Hari)</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Plane className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Maskapai &amp; Rute</p>
                <p className="font-semibold text-slate-800">{pkg.airline}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Hotel Makkah</p>
                <p className="font-semibold text-slate-800 flex items-center gap-1">
                  {pkg.hotel_makkah}
                  <span className="inline-flex text-gold-500">
                    {Array.from({ length: pkg.hotel_makkah_star || 5 }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-gold-400" />
                    ))}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Hotel Madinah &amp; Asal Keberangkatan</p>
                <p className="font-semibold text-slate-800">{pkg.hotel_madinah} • {pkg.departure_city}</p>
              </div>
            </div>
          </div>

          {pkg.description && (
            <div>
              <h4 className="font-semibold text-emerald-950 mb-1.5">Deskripsi Program</h4>
              <p className="text-sm text-slate-600 leading-relaxed">{pkg.description}</p>
            </div>
          )}

          {facilities.length > 0 && (
            <div>
              <h4 className="font-semibold text-emerald-950 mb-2.5">Fasilitas Termasuk</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {facilities.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {itinerary.length > 0 && (
            <div>
              <h4 className="font-semibold text-emerald-950 mb-2.5">Gambaran Itinerary</h4>
              <ul className="space-y-2 text-sm text-slate-700 border-l-2 border-emerald-200 pl-4">
                {itinerary.map((step, idx) => (
                  <li key={idx} className="relative">
                    <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-gold-500" />
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
            <a
              href={buildWhatsAppUrl(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-800 transition-colors shadow-md"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Daftar &amp; Konsultasi via WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
