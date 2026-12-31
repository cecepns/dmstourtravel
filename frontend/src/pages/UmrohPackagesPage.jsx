import { useEffect, useState, useCallback } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { requestGet } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";
import { useDebounce } from "@/hooks/useDebounce";
import PackageCard from "@/components/PackageCard";
import Pagination from "@/components/Pagination";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";

const SUBCATEGORIES = [
  { value: "", label: "Semua Program" },
  { value: "reguler", label: "Umroh Reguler" },
  { value: "plus_wisata", label: "Umroh Plus Wisata" },
  { value: "vip", label: "Umroh VIP" },
];

export default function UmrohPackagesPage() {
  const [packages, setPackages] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [sort, setSort] = useState("departure_asc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const debouncedSearch = useDebounce(search, 350);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await requestGet(API_ENDPOINTS.PACKAGES.LIST, {
        category: "umroh",
        status: "active",
        page,
        limit,
        search: debouncedSearch,
        subcategory,
        sort,
      });
      setPackages(res.data || []);
      setPagination(res.pagination || { page: 1, limit, total: 0, totalPages: 1 });
    } catch {
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, subcategory, sort]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, subcategory, sort, limit]);

  return (
    <div>
      {/* Page Banner */}
      <section className="relative bg-emerald-950 py-16 text-white overflow-hidden">
        <img
          src="/images/madinah-nabawi.jpg"
          alt="Masjid Nabawi Madinah"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
            Program Umroh Resmi
          </span>
          <h1 className="font-bold text-3xl sm:text-5xl mt-2">
            Paket Umroh
          </h1>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-100 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari paket umroh, maskapai, atau nama hotel..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {/* Sort */}
            <div className="relative">
              <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="departure_asc">Keberangkatan Terdekat</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
                <option value="newest">Terbaru Ditambahkan</option>
              </select>
            </div>
          </div>

          {/* Subcategory Pills */}
          <div className="flex flex-wrap gap-2">
            {SUBCATEGORIES.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setSubcategory(tab.value)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                  subcategory === tab.value
                    ? "bg-emerald-900 text-white"
                    : "bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <LoadingSpinner text="Memuat daftar paket umroh..." />
        ) : packages.length === 0 ? (
          <EmptyState
            title="Paket Umroh Tidak Ditemukan"
            description="Coba kata kunci atau kategori lain, atau hubungi CS kami untuk jadwal khusus."
          />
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
