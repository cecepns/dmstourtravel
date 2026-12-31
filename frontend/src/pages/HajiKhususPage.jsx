import { useEffect, useState, useCallback } from "react";
import { Search, CheckCircle2, XCircle, ArrowDown } from "lucide-react";
import { requestGet } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";
import { useDebounce } from "@/hooks/useDebounce";
import { COMPANY_INFO, formatCurrency } from "@/utils/format";
import { useSiteSettings } from "@/context/SettingsContext";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import PackageCard from "@/components/PackageCard";
import Pagination from "@/components/Pagination";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";

const BENEFITS = [
  { title: "Tanpa Antri Lama", desc: "Berangkat lebih cepat tanpa menunggu puluhan tahun." },
  { title: "Fasilitas VIP", desc: "Akomodasi hotel bintang 5 & tenda Maktab terbaik di Mina & Arafah." },
  { title: "Pendampingan Aman", desc: "Dibimbing langsung oleh pembimbing ibadah & tim medis 24 jam." },
  { title: "Akomodasi Nyaman", desc: "Transportasi Kereta Cepat Haramain & katering fullboard Nusantara." },
];

const SUDAH_TERMASUK = [
  "Tiket Penerbangan PP Saudia Airlines / Garuda Indonesia",
  "Bimbingan Manasik & hotel transit sebelum berangkat",
  "Hotel Bintang 5 di Makkah & Madinah + Apartemen Transit Aziziyah",
  "Makan Fullboard 3x sehari menu Nusantara",
  "Maktab Armina VIP Grade A (dekat Jamarat)",
  "Komponen biaya & pendaftaran porsi sistem Siskopatuh / e-Hajj",
  "Transportasi Kereta Cepat Haramain & Bus Hajj Charter",
  "Tour Leader, Pembimbing Ibadah, Dokter & Muthawif",
  "Asuransi Kesehatan & Perjalanan Haji",
  "Perlengkapan Koper, Tas, Kain Ihram/Mukena & Free City Tour Thaif",
];

const BELUM_TERMASUK = [
  "Tiket penerbangan domestik dari/ke bandara keberangkatan",
  "Kelebihan bagasi (excess baggage) sesuai ketentuan maskapai",
  "Pengeluaran pribadi (laundry, telepon, minibar, dll)",
  "Layanan kursi roda & jasa pendorong khusus",
  "Biaya administrasi pindah PIN PIHK & pengurusan dokumen pribadi",
  "Upgrade tiket pesawat ke Business Class atau upgrade kamar transit",
  "DAM Haji / Qurban & agenda tour di luar program resmi",
];

export default function HajiKhususPage() {
  const { settings, getWhatsAppUrl } = useSiteSettings();
  const includedList = (settings.haji_included || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const excludedList = (settings.haji_excluded || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const [packages, setPackages] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const debouncedSearch = useDebounce(search, 350);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await requestGet(API_ENDPOINTS.PACKAGES.LIST, {
        category: "haji_khusus",
        status: "active",
        page,
        limit,
        search: debouncedSearch,
        subcategory,
      });
      setPackages(res.data || []);
      setPagination(res.pagination || { page: 1, limit, total: 0, totalPages: 1 });
    } catch {
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, subcategory]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, subcategory, limit]);

  const highlightPkg = packages[0];

  return (
    <div className="bg-white">
      {/* 1. Split Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
              Haji Khusus
            </span>
            <h1 className="font-bold text-3xl sm:text-5xl text-slate-900 leading-tight">
              {settings.haji_hero_title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {settings.haji_hero_subtitle}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-100 text-xs font-semibold text-emerald-900">
              <span>Izin PPIU: {COMPANY_INFO.ppiuNumber}</span>
              <span>•</span>
              <span>Terintegrasi Siskopatuh</span>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={getWhatsAppUrl("Assalamu'alaikum, saya ingin mendaftar / konsultasi Program Haji Khusus PT. DMS Tour & Travel.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors shadow"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Daftar Sekarang</span>
              </a>
              <a
                href="#paket-haji"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                <span>Detail Program</span>
                <ArrowDown className="w-4 h-4" />
              </a>
            </div>
            <p className="text-xs text-slate-400">*Kuota seat resmi terbatas setiap tahun</p>
          </div>

          <div className="relative">
            <div className="rounded-3xl overflow-hidden shadow-xl border border-emerald-100 bg-emerald-950">
              <img
                src="/images/haji-vip.jpg"
                alt="Program Haji Khusus DMS Tour & Travel"
                className="w-full h-[340px] sm:h-[400px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Benefit Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
            Benefit
          </span>
          <h2 className="font-bold text-2xl sm:text-3xl text-slate-900">
            Benefit Yang Kami Berikan Untuk Jamaah
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Memastikan ibadah Haji Anda berjalan dengan tenang, khusyuk, dan tanpa rasa khawatir.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BENEFITS.map((b, i) => (
            <div key={i} className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-emerald-300 transition-colors">
              <h3 className="font-bold text-slate-900 text-sm">{b.title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Amankan Seatnya Split Section (IDR) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <img
            src="/images/jamaah-bimbingan.jpg"
            alt="Amankan Porsi Haji Khusus"
            className="rounded-3xl w-full h-[360px] object-cover shadow-lg border border-slate-100"
          />

          <div className="space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
              Amankan Seatnya
            </span>
            <h2 className="font-bold text-2xl sm:text-4xl text-slate-900 leading-snug">
              {settings.haji_seat_title}
            </h2>
            <p className="text-sm text-slate-600">
              {settings.haji_seat_subtitle}
            </p>

            <div className="space-y-3 pt-1">
              {[
                { title: "Tanpa Antri Lama", desc: "Tidak perlu menunggu hingga 25–40 tahun seperti haji reguler." },
                { title: "Kemudahan Bayar", desc: "Setoran awal porsi resmi Kemenag & bisa dilunasi bertahap." },
                { title: "Waktu Tunggu Singkat", desc: "Estimasi 5–8 tahun (Haji Khusus) atau langsung berangkat (Furoda)." },
              ].map((box, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-white">
                  <h4 className="font-bold text-slate-900 text-sm">{box.title}</h4>
                  <p className="text-xs text-slate-600 mt-0.5">{box.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Highlight Program Haji Khusus (Selang-seling: Teks Kiri, Gambar Kanan) */}
      {highlightPkg && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-2">
            <div className="p-6 sm:p-8 space-y-5 order-2 lg:order-1">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                Program {highlightPkg.duration_days} Hari
              </span>
              <div>
                <h2 className="font-bold text-2xl text-slate-900">{highlightPkg.title}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Ibadah Haji nyaman, aman, dan terpercaya bersama {COMPANY_INFO.name}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl border border-slate-200">
                  <p className="text-xs font-bold text-slate-900">
                    {formatCurrency(highlightPkg.price_quad, "IDR")}
                  </p>
                  <p className="text-[11px] text-slate-500">/ pax (Quad)</p>
                </div>
                <div className="p-3 rounded-xl border border-slate-200">
                  <p className="text-xs font-bold text-slate-900">
                    {formatCurrency(highlightPkg.price_triple, "IDR")}
                  </p>
                  <p className="text-[11px] text-slate-500">/ pax (Triple)</p>
                </div>
                <div className="p-3 rounded-xl border border-slate-200">
                  <p className="text-xs font-bold text-slate-900">
                    {formatCurrency(highlightPkg.price_double, "IDR")}
                  </p>
                  <p className="text-[11px] text-slate-500">/ pax (Double)</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-100 space-y-1.5 text-xs text-emerald-900">
                <p className="font-bold text-sm mb-2">Fasilitas Utama</p>
                <p>• Hotel Bintang 5 ({highlightPkg.hotel_makkah} &amp; {highlightPkg.hotel_madinah})</p>
                <p>• Tenda Mina VIP (Maktab Grade A dekat Jamarat)</p>
                <p>• Maskapai {highlightPkg.airline}</p>
                <p>• Kereta Cepat Haramain &amp; Free City Tour Thaif</p>
              </div>
            </div>

            <img
              src="/images/hero-kaaba.jpg"
              alt={highlightPkg.title}
              className="w-full h-72 lg:h-full object-cover order-1 lg:order-2"
            />
          </div>
        </section>
      )}

      {/* 5. Rincian Fasilitas: Sudah Termasuk vs Belum Termasuk */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
            Fasilitas
          </span>
          <h2 className="font-bold text-2xl sm:text-3xl text-slate-900">
            Rincian Fasilitas Paket Haji Khusus
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-4">
            <h3 className="font-bold text-lg text-emerald-950">Sudah Termasuk</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-emerald-900">
              {(includedList.length > 0 ? includedList : SUDAH_TERMASUK).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Belum Termasuk</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
              {(excludedList.length > 0 ? excludedList : BELUM_TERMASUK).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <XCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Skema Pembayaran Resmi */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
              Pembayaran
            </span>
            <h3 className="font-bold text-2xl text-slate-900">Skema Pembayaran Resmi</h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Seluruh transaksi dilakukan atas nama resmi <strong>{COMPANY_INFO.legalName}</strong> dengan bukti setoran porsi Siskopatuh Kemenag RI.
            </p>
          </div>
          <div className="w-full lg:w-auto bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs sm:text-sm text-emerald-950 space-y-1.5">
            <p><strong>Tahap 1:</strong> {settings.haji_payment_step1}</p>
            <p><strong>Tahap 2:</strong> {settings.haji_payment_step2}</p>
          </div>
        </div>
      </section>

      {/* 7. List Paket Haji Khusus */}
      <section id="paket-haji" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-bold text-2xl text-emerald-950">Pilihan Paket Haji Khusus</h2>
          <div className="flex flex-wrap gap-2">
            {[
              { value: "", label: "Semua" },
              { value: "haji_khusus", label: "Haji Khusus PIHK" },
              { value: "furoda", label: "Haji Furoda" },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setSubcategory(tab.value)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  subcategory === tab.value
                    ? "bg-emerald-900 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari paket Haji Khusus..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        {loading ? (
          <LoadingSpinner text="Memuat paket haji khusus..." />
        ) : packages.length === 0 ? (
          <EmptyState title="Paket Haji Khusus Tidak Ditemukan" />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={limit}
              onPageChange={setPage}
              onLimitChange={setLimit}
            />
          </>
        )}
      </section>

    </div>
  );
}
