import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Star,
  Quote,
  CheckCircle2,
  ShieldCheck,
  Building2,
  HeartHandshake,
  Plane,
  Award,
} from "lucide-react";
import { requestGet } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";
import { COMPANY_INFO } from "@/utils/format";
import { useSiteSettings } from "@/context/SettingsContext";
import HeroSlideshow from "@/components/HeroSlideshow";
import GuidesSlider from "@/components/GuidesSlider";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import PackageCard from "@/components/PackageCard";
import LoadingSpinner from "@/components/LoadingSpinner";

const TRUST_PILLARS = [
  { icon: "/icons/icon-shield.jpg", title: "Izin PPIU U.17 Tahun 2022" },
  { icon: "/icons/icon-airplane.jpg", title: "100% Pasti Berangkat" },
  { icon: "/icons/icon-hotel.jpg", title: "Hotel Bintang 4 & 5" },
  { icon: "/icons/icon-muthawif.jpg", title: "Bimbingan Muthawif" },
];

const REASON_ICONS = {
  ShieldCheck,
  CheckCircle2,
  Building2,
  HeartHandshake,
  Plane,
  Award,
};

export default function HomePage() {
  const { settings, getWhatsAppUrl } = useSiteSettings();
  const missionsList = (settings.company_missions || "")
    .split("\n")
    .map((m) => m.trim())
    .filter(Boolean);
  const [featuredPackages, setFeaturedPackages] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [guides, setGuides] = useState([]);
  const [reasons, setReasons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadData = async () => {
      try {
        const [pkgRes, testiRes, guidesRes, reasonsRes] = await Promise.all([
          requestGet(API_ENDPOINTS.PACKAGES.LIST, { featured: 1, limit: 6, status: "active" }),
          requestGet(API_ENDPOINTS.TESTIMONIALS.LIST, { active: 1, limit: 6 }),
          requestGet(API_ENDPOINTS.GUIDES.LIST, { active: 1, limit: 25 }),
          requestGet(API_ENDPOINTS.REASONS.LIST, { active: 1, limit: 12 }),
        ]);
        if (mounted) {
          setFeaturedPackages(pkgRes.data || []);
          setTestimonials(testiRes.data || []);
          setGuides(guidesRes.data || []);
          setReasons(reasonsRes.data || []);
        }
      } catch {
        // Handled gracefully
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Video-Style Slideshow */}
      <HeroSlideshow>
        <div className="max-w-2xl space-y-5">
          <p className="text-xs sm:text-sm font-semibold text-gold-400 uppercase tracking-widest">
            {COMPANY_INFO.name} • PPIU {COMPANY_INFO.ppiuNumber}
          </p>

          <h1 className="font-bold text-3xl sm:text-5xl lg:text-6xl text-white leading-tight">
            Perjalanan Umroh &amp; <span className="text-gold-400">Haji Khusus</span> Terpercaya
          </h1>

          <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
            <Link
              to="/paket-umroh"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white font-semibold shadow-lg hover:from-gold-600 hover:to-gold-700 transition-all"
            >
              <span>Paket Umroh</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/paket-haji-khusus"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/15 border border-white/30 text-white font-semibold backdrop-blur-sm hover:bg-white/25 transition-all"
            >
              <span>Paket Haji Khusus</span>
            </Link>
          </div>
        </div>
      </HeroSlideshow>

      {/* Compact Trust Bar */}
      <section className="relative -mt-8 z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {TRUST_PILLARS.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-emerald-100 shadow-md flex items-center gap-3.5"
            >
              <img
                src={item.icon}
                alt={item.title}
                className="w-12 h-12 rounded-xl object-contain shrink-0"
              />
              <h3 className="font-semibold text-emerald-950 text-xs sm:text-sm">{item.title}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Packages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-aos="fade-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h2 className="font-bold text-2xl sm:text-3xl text-emerald-950">
            Paket Umroh &amp; Haji Pilihan
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/paket-umroh"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-200 text-sm font-semibold text-emerald-900 hover:bg-emerald-50 transition-colors"
            >
              <span>Semua Paket Umroh</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/paket-haji-khusus"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-900 text-sm font-semibold text-white hover:bg-emerald-800 transition-colors"
            >
              <span>Haji Khusus</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Memuat paket..." />
        ) : featuredPackages.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-emerald-100">
            <p className="text-slate-600 text-sm">Belum ada paket yang ditampilkan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </section>

      {/* Mengapa Memilih DMS Tour & Travel */}
      {reasons.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14" data-aos="fade-up">
          <h2 className="font-bold text-2xl sm:text-3xl text-slate-900 text-center mb-10">
            Mengapa Memilih {COMPANY_INFO.shortName}?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {reasons.map((r) => {
              const Icon = REASON_ICONS[r.icon_name] || ShieldCheck;
              return (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-emerald-950 text-sm sm:text-base">{r.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {r.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Visi & Misi */}
      <section className="bg-emerald-950 text-white py-16" data-aos="fade-up">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <img
              src="/images/jamaah-bimbingan.jpg"
              alt="Jamaah DMS Tour & Travel"
              className="rounded-2xl shadow-2xl border border-emerald-800 w-full h-[360px] object-cover"
            />

            <div className="space-y-5">
              <h2 className="font-bold text-2xl sm:text-3xl">
                {COMPANY_INFO.legalName}
              </h2>

              <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-5 space-y-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gold-400 mb-1">
                    Visi
                  </h3>
                  <p className="text-sm text-white font-medium leading-relaxed">
                    "{settings.company_vision || COMPANY_INFO.vision}"
                  </p>
                </div>
                <div className="pt-3 border-t border-emerald-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gold-400 mb-2">
                    Misi
                  </h3>
                  <ul className="space-y-2">
                    {(missionsList.length > 0 ? missionsList : COMPANY_INFO.missions).map((misi, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-emerald-100/95">
                        <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                        <span>{misi}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pembimbing Bersertifikat Resmi (Slider) */}
      <GuidesSlider guides={guides} />

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="bg-emerald-50/60 py-16 border-y border-emerald-100" data-aos="fade-up">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-bold text-2xl sm:text-3xl text-emerald-950 mb-8 text-center">
              Testimoni Jamaah
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5 text-gold-400">
                        {Array.from({ length: t.rating || 5 }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-gold-400" />
                        ))}
                      </div>
                      <Quote className="w-5 h-5 text-emerald-200" />
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">"{t.quote}"</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                    <p className="font-bold text-emerald-950 text-sm">{t.jamaah_name}</p>
                    <p className="text-xs text-slate-500">
                      {t.package_name} • {t.city}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Split Consultation CTA Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" data-aos="fade-up">
        <div className="rounded-3xl border border-slate-200 bg-slate-50/80 overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-2 items-center">
          <div className="relative h-72 lg:h-full min-h-[320px]">
            <img
              src="/images/jamaah-bimbingan.jpg"
              alt="Jamaah PT. DMS Tour & Travel"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white space-y-1">
              <p className="text-xs sm:text-sm italic leading-relaxed">
                "Perjalanan ibadah yang tenang, nyaman, dan penuh kekhusyukan bersama keluarga."
              </p>
              <p className="text-xs font-bold text-gold-300">
                Jamaah {COMPANY_INFO.shortName}
              </p>
            </div>
          </div>

          <div className="p-8 sm:p-12 space-y-5">
            <h2 className="font-bold text-2xl sm:text-3xl text-slate-900 leading-snug">
              Rencanakan Perjalanan Ibadah Umroh Anda Bersama {COMPANY_INFO.shortName}.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Hubungi tim kami untuk mendapatkan informasi jadwal keberangkatan, pilihan hotel, serta pendaftaran Umroh &amp; Haji Khusus.
            </p>
            <div>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gold-500 text-white text-sm font-semibold hover:bg-gold-600 transition-colors shadow-md"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Konsultasi Gratis</span>
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
