import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Plane,
  Building2,
  MapPin,
  Star,
  CheckCircle2,
  Users,
  Clock,
} from "lucide-react";
import { requestGet } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";
import { formatCurrency, formatDate, getImageUrl } from "@/utils/format";
import { useSiteSettings } from "@/context/SettingsContext";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";

export default function PackageDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getWhatsAppUrl } = useSiteSettings();
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    requestGet(API_ENDPOINTS.PACKAGES.DETAIL(id))
      .then((res) => {
        if (mounted) setPkg(res.data || null);
      })
      .catch(() => {
        if (mounted) setPkg(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <LoadingSpinner text="Memuat detail paket..." />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-6">
        <EmptyState
          title="Paket Tidak Ditemukan"
          description="Maaf, paket yang Anda cari tidak tersedia atau sudah dihapus."
        />
        <div className="text-center">
          <Link
            to="/paket-umroh"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Lihat Semua Paket</span>
          </Link>
        </div>
      </div>
    );
  }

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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Back Button */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-900 hover:text-emerald-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali</span>
      </button>

      {/* Top Hero Card */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-2">
        <div className="relative h-72 sm:h-96 lg:h-full bg-emerald-950">
          <img
            src={getImageUrl(pkg.image_url)}
            alt={pkg.title}
            className="w-full h-full object-cover"
          />
          {pkg.badge && (
            <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-gold-500 text-white text-xs font-bold shadow">
              {pkg.badge}
            </span>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold uppercase">
                {pkg.category === "haji_khusus" ? "Haji Khusus" : "Paket Umroh"}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                <Clock className="w-3.5 h-3.5" />
                {pkg.duration_days} Hari
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold">
                <Users className="w-3.5 h-3.5" />
                Sisa {pkg.available_seats} Seat
              </span>
            </div>

            <h1 className="font-bold text-2xl sm:text-3xl text-slate-900 leading-snug">
              {pkg.title}
            </h1>

            {/* Price Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100">
                <p className="text-[11px] text-emerald-800 font-medium">Quad (Sekamar 4)</p>
                <p className="text-base font-bold text-emerald-950 mt-0.5">
                  {formatCurrency(pkg.price_quad, pkg.currency)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100">
                <p className="text-[11px] text-emerald-800 font-medium">Triple (Sekamar 3)</p>
                <p className="text-base font-bold text-emerald-950 mt-0.5">
                  {formatCurrency(pkg.price_triple, pkg.currency)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100">
                <p className="text-[11px] text-emerald-800 font-medium">Double (Sekamar 2)</p>
                <p className="text-base font-bold text-emerald-950 mt-0.5">
                  {formatCurrency(pkg.price_double, pkg.currency)}
                </p>
              </div>
            </div>

            {/* Key Specs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Keberangkatan</p>
                  <p className="font-semibold text-slate-800">{formatDate(pkg.departure_date)}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Plane className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Maskapai</p>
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
                  <p className="text-xs text-slate-500">Hotel Madinah</p>
                  <p className="font-semibold text-slate-800">{pkg.hotel_madinah}</p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
            <a
              href={getWhatsAppUrl(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#25D366] text-white font-semibold hover:bg-[#1ebe5d] transition-colors shadow"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>Daftar via WhatsApp</span>
            </a>
            <Link
              to="/hubungi-kami"
              className="inline-flex items-center justify-center px-5 py-3.5 rounded-xl border border-emerald-200 text-emerald-900 font-semibold hover:bg-emerald-50 transition-colors"
            >
              Form Pendaftaran
            </Link>
          </div>
        </div>
      </div>

      {/* Description, Facilities & Itinerary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {pkg.description && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
              <h2 className="font-bold text-lg text-slate-900">Deskripsi Program</h2>
              <div
                className="prose-quill text-sm text-slate-600"
                dangerouslySetInnerHTML={{ __html: pkg.description }}
              />
            </div>
          )}

          {facilities.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-bold text-lg text-slate-900">Fasilitas Termasuk</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {facilities.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {itinerary.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 h-fit">
            <h2 className="font-bold text-lg text-slate-900">Rencana Perjalanan</h2>
            <div className="space-y-3">
              {itinerary.map((step, idx) => {
                const colonIdx = step.indexOf(":");
                const dayLabel = colonIdx > -1 ? step.slice(0, colonIdx).trim() : `Hari ${idx + 1}`;
                const desc = colonIdx > -1 ? step.slice(colonIdx + 1).trim() : step;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3.5 p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-900 text-gold-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-emerald-900 uppercase tracking-wide">
                        {dayLabel}
                      </p>
                      <p className="text-sm text-slate-700 mt-0.5 leading-snug">{desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
