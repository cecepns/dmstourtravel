import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Package,
  MessageSquareQuote,
  Inbox,
  LogOut,
  Menu,
  X,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Share2,
  Save,
  Loader2,
  Users,
  FileText,
  Briefcase,
  Award,
} from "lucide-react";
import toast from "react-hot-toast";
import { requestGet, requestPut, requestDelete } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";
import { formatCurrency, formatDate, getImageUrl } from "@/utils/format";
import { useSiteSettings } from "@/context/SettingsContext";
import { useDebounce } from "@/hooks/useDebounce";
import Pagination from "@/components/Pagination";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";
import ConfirmModal from "@/components/ConfirmModal";
import PackageFormModal from "@/components/admin/PackageFormModal";
import TestimonialFormModal from "@/components/admin/TestimonialFormModal";
import GuideFormModal from "@/components/admin/GuideFormModal";
import ServiceFormModal from "@/components/admin/ServiceFormModal";
import ReasonFormModal from "@/components/admin/ReasonFormModal";

const TABS = [
  { id: "packages", label: "Paket Umroh & Haji", icon: Package },
  { id: "reasons", label: "Alasan Memilih", icon: Award },
  { id: "guides", label: "Pembimbing", icon: Users },
  { id: "testimonials", label: "Testimoni Jamaah", icon: MessageSquareQuote },
  { id: "inquiries", label: "Pesan Masuk", icon: Inbox },
  { id: "content", label: "Konten Halaman", icon: FileText },
  { id: "settings", label: "Kontak & Sosmed", icon: Share2 },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { refreshSettings } = useSiteSettings();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("packages");
  const [stats, setStats] = useState(null);

  // List state
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Modals
  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null);
  const [testiModalOpen, setTestiModalOpen] = useState(false);
  const [editingTesti, setEditingTesti] = useState(null);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [editingGuide, setEditingGuide] = useState(null);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [reasonModalOpen, setReasonModalOpen] = useState(false);
  const [editingReason, setEditingReason] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Contact, Social Media & Page Content Settings
  const [socialForm, setSocialForm] = useState({
    whatsapp_number: "",
    phone_display: "",
    office_address: "",
    sharelok_url: "",
    maps_embed_url: "",
    instagram_url: "",
    tiktok_url: "",
    facebook_url: "",
    company_vision: "",
    company_missions: "",
    haji_hero_title: "",
    haji_hero_subtitle: "",
    haji_seat_title: "",
    haji_seat_subtitle: "",
    haji_included: "",
    haji_excluded: "",
    haji_payment_step1: "",
    haji_payment_step2: "",
  });
  const [savingSocial, setSavingSocial] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    const token = localStorage.getItem("dms_admin_token");
    if (!token) {
      navigate("/admin/login");
    }
  }, [navigate]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await requestGet(API_ENDPOINTS.DASHBOARD.STATS);
      setStats(res.data);
    } catch {
      // handled by interceptor
    }
  }, []);

  const fetchList = useCallback(async () => {
    if (activeTab === "settings" || activeTab === "content") {
      setLoading(true);
      try {
        const res = await requestGet(API_ENDPOINTS.SETTINGS.GET);
        if (res?.data) {
          setSocialForm((prev) => ({ ...prev, ...res.data }));
        }
      } catch {
        toast.error("Gagal memuat pengaturan.");
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const endpointMap = {
        packages: API_ENDPOINTS.PACKAGES.LIST,
        services: API_ENDPOINTS.SERVICES.LIST,
        reasons: API_ENDPOINTS.REASONS.LIST,
        guides: API_ENDPOINTS.GUIDES.LIST,
        testimonials: API_ENDPOINTS.TESTIMONIALS.LIST,
        inquiries: API_ENDPOINTS.INQUIRIES.LIST,
      };
      const res = await requestGet(endpointMap[activeTab], {
        page,
        limit,
        search: debouncedSearch,
      });
      setItems(res.data || []);
      setPagination(res.pagination || { page: 1, limit, total: 0, totalPages: 1 });
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate("/admin/login");
      }
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, limit, debouncedSearch, navigate]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, debouncedSearch, limit]);

  const handleLogout = () => {
    localStorage.removeItem("dms_admin_token");
    localStorage.removeItem("dms_admin_user");
    toast.success("Berhasil keluar dari Admin Panel.");
    navigate("/admin/login");
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const urlMap = {
        packages: API_ENDPOINTS.PACKAGES.DELETE(deleteTarget.id),
        services: API_ENDPOINTS.SERVICES.DELETE(deleteTarget.id),
        reasons: API_ENDPOINTS.REASONS.DELETE(deleteTarget.id),
        guides: API_ENDPOINTS.GUIDES.DELETE(deleteTarget.id),
        testimonials: API_ENDPOINTS.TESTIMONIALS.DELETE(deleteTarget.id),
        inquiries: API_ENDPOINTS.INQUIRIES.DELETE(deleteTarget.id),
      };
      await requestDelete(urlMap[activeTab]);
      toast.success("Data berhasil dihapus!");
      setDeleteTarget(null);
      fetchList();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus data.");
    } finally {
      setDeleting(false);
    }
  };

  const handleInquiryStatus = async (id, status) => {
    try {
      await requestPut(API_ENDPOINTS.INQUIRIES.UPDATE(id), { status });
      toast.success("Status konsultasi diperbarui.");
      fetchList();
      fetchStats();
    } catch {
      toast.error("Gagal memperbarui status.");
    }
  };

  const handleSaveSocial = async (e) => {
    e.preventDefault();
    setSavingSocial(true);
    try {
      await requestPut(API_ENDPOINTS.SETTINGS.UPDATE, socialForm);
      refreshSettings();
      toast.success("Pengaturan kontak & sosial media berhasil disimpan!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan pengaturan.");
    } finally {
      setSavingSocial(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Collapsible Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-emerald-950 text-white flex flex-col transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 border-b border-emerald-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="DMS" className="w-9 h-9 rounded-full bg-white p-0.5" />
            <div>
              <p className="font-display font-bold text-sm">DMS Admin</p>
              <p className="text-[11px] text-gold-400">Daanish Mika Salsa</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-lg hover:bg-emerald-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearch("");
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-left whitespace-nowrap transition-colors ${
                  active
                    ? "bg-gold-500 text-white shadow"
                    : "text-emerald-100 hover:bg-emerald-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-emerald-900 space-y-2">
          <Link
            to="/"
            className="w-full flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-semibold text-emerald-200 hover:bg-emerald-900"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Lihat Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-semibold text-red-300 hover:bg-red-950/50"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display font-bold text-xl text-emerald-950">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>

          {activeTab === "packages" && (
            <button
              type="button"
              onClick={() => {
                setEditingPkg(null);
                setPkgModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Paket</span>
            </button>
          )}
          {activeTab === "testimonials" && (
            <button
              type="button"
              onClick={() => {
                setEditingTesti(null);
                setTestiModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Testimoni</span>
            </button>
          )}
          {activeTab === "guides" && (
            <button
              type="button"
              onClick={() => {
                setEditingGuide(null);
                setGuideModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Pembimbing</span>
            </button>
          )}
          {activeTab === "services" && (
            <button
              type="button"
              onClick={() => {
                setEditingService(null);
                setServiceModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Layanan</span>
            </button>
          )}
          {activeTab === "reasons" && (
            <button
              type="button"
              onClick={() => {
                setEditingReason(null);
                setReasonModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Alasan</span>
            </button>
          )}
        </header>

        <main className="p-4 sm:p-6 space-y-6">
          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="text-xs text-slate-500">Paket Umroh</p>
                <p className="text-2xl font-bold text-emerald-950 mt-1">{stats.umrohPackages}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="text-xs text-slate-500">Paket Haji Khusus</p>
                <p className="text-2xl font-bold text-emerald-950 mt-1">{stats.hajiPackages}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="text-xs text-slate-500">Testimoni Jamaah</p>
                <p className="text-2xl font-bold text-emerald-950 mt-1">{stats.testimonials}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="text-xs text-slate-500">Konsultasi Baru</p>
                <p className="text-2xl font-bold text-gold-600 mt-1">{stats.newInquiries}</p>
              </div>
            </div>
          )}

          {/* Search Bar (only for list tabs) */}
          {activeTab !== "settings" && activeTab !== "content" && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari data..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>
          )}

          {/* Content / Settings Form or Table */}
          {loading ? (
            <LoadingSpinner />
          ) : activeTab === "content" ? (
            <form
              onSubmit={handleSaveSocial}
              className="bg-white rounded-2xl border border-slate-200 p-6 max-w-4xl space-y-6"
            >
              <div>
                <h2 className="font-bold text-lg text-emerald-950">Visi &amp; Misi Perusahaan (Beranda)</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tulis setiap poin Misi pada baris baru (Enter).
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Visi</label>
                  <textarea
                    rows={2}
                    value={socialForm.company_vision}
                    onChange={(e) => setSocialForm((p) => ({ ...p, company_vision: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Misi (1 poin per baris)
                  </label>
                  <textarea
                    rows={5}
                    value={socialForm.company_missions}
                    onChange={(e) => setSocialForm((p) => ({ ...p, company_missions: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h2 className="font-bold text-lg text-emerald-950">Konten Halaman Haji Khusus</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tulis daftar fasilitas Sudah Termasuk &amp; Belum Termasuk 1 item per baris.
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Judul Hero Haji Khusus
                    </label>
                    <input
                      type="text"
                      value={socialForm.haji_hero_title}
                      onChange={(e) => setSocialForm((p) => ({ ...p, haji_hero_title: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Judul Bagian Amankan Porsi
                    </label>
                    <input
                      type="text"
                      value={socialForm.haji_seat_title}
                      onChange={(e) => setSocialForm((p) => ({ ...p, haji_seat_title: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Subjudul Hero Haji Khusus
                    </label>
                    <textarea
                      rows={2}
                      value={socialForm.haji_hero_subtitle}
                      onChange={(e) => setSocialForm((p) => ({ ...p, haji_hero_subtitle: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Subjudul Amankan Porsi
                    </label>
                    <textarea
                      rows={2}
                      value={socialForm.haji_seat_subtitle}
                      onChange={(e) => setSocialForm((p) => ({ ...p, haji_seat_subtitle: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Fasilitas Sudah Termasuk (1 per baris)
                    </label>
                    <textarea
                      rows={6}
                      value={socialForm.haji_included}
                      onChange={(e) => setSocialForm((p) => ({ ...p, haji_included: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Belum Termasuk (1 per baris)
                    </label>
                    <textarea
                      rows={6}
                      value={socialForm.haji_excluded}
                      onChange={(e) => setSocialForm((p) => ({ ...p, haji_excluded: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Skema Pembayaran Tahap 1
                    </label>
                    <input
                      type="text"
                      value={socialForm.haji_payment_step1}
                      onChange={(e) => setSocialForm((p) => ({ ...p, haji_payment_step1: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Skema Pembayaran Tahap 2
                    </label>
                    <input
                      type="text"
                      value={socialForm.haji_payment_step2}
                      onChange={(e) => setSocialForm((p) => ({ ...p, haji_payment_step2: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSocial}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60"
              >
                {savingSocial ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{savingSocial ? "Menyimpan..." : "Simpan Konten Halaman"}</span>
              </button>
            </form>
          ) : activeTab === "settings" ? (
            <form
              onSubmit={handleSaveSocial}
              className="bg-white rounded-2xl border border-slate-200 p-6 max-w-2xl space-y-5"
            >
              <div>
                <h2 className="font-bold text-lg text-emerald-950">Kontak WhatsApp &amp; Sosial Media</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perubahan nomor WhatsApp dan link sosial media langsung berlaku di seluruh website.
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nomor WhatsApp (Format 62...)
                    </label>
                    <input
                      type="text"
                      value={socialForm.whatsapp_number}
                      onChange={(e) => setSocialForm((p) => ({ ...p, whatsapp_number: e.target.value }))}
                      placeholder="6282185151511"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Tampilan Nomor HP / WA
                    </label>
                    <input
                      type="text"
                      value={socialForm.phone_display}
                      onChange={(e) => setSocialForm((p) => ({ ...p, phone_display: e.target.value }))}
                      placeholder="0821-8515-1511"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Alamat Kantor Lengkap
                  </label>
                  <textarea
                    rows={2}
                    value={socialForm.office_address}
                    onChange={(e) => setSocialForm((p) => ({ ...p, office_address: e.target.value }))}
                    placeholder="Jl. Jend. Ryacudu No. 24D, Bandar Lampung"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Link Sharelok Google Maps
                    </label>
                    <input
                      type="url"
                      value={socialForm.sharelok_url}
                      onChange={(e) => setSocialForm((p) => ({ ...p, sharelok_url: e.target.value }))}
                      placeholder="https://share.google/..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Google Maps Embed URL (Iframe)
                    </label>
                    <input
                      type="url"
                      value={socialForm.maps_embed_url}
                      onChange={(e) => setSocialForm((p) => ({ ...p, maps_embed_url: e.target.value }))}
                      placeholder="https://maps.google.com/maps?q=...&output=embed"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={socialForm.instagram_url}
                    onChange={(e) => setSocialForm((p) => ({ ...p, instagram_url: e.target.value }))}
                    placeholder="https://instagram.com/dmstourtravel"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    TikTok URL
                  </label>
                  <input
                    type="url"
                    value={socialForm.tiktok_url}
                    onChange={(e) => setSocialForm((p) => ({ ...p, tiktok_url: e.target.value }))}
                    placeholder="https://tiktok.com/@dmstourtravel"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Facebook URL
                  </label>
                  <input
                    type="url"
                    value={socialForm.facebook_url}
                    onChange={(e) => setSocialForm((p) => ({ ...p, facebook_url: e.target.value }))}
                    placeholder="https://facebook.com/dmstourtravel"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSocial}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60"
              >
                {savingSocial ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{savingSocial ? "Menyimpan..." : "Simpan Perubahan"}</span>
              </button>
            </form>
          ) : items.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                {activeTab === "packages" && (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3">Gambar</th>
                        <th className="px-4 py-3">Paket</th>
                        <th className="px-4 py-3">Kategori</th>
                        <th className="px-4 py-3">Harga Quad</th>
                        <th className="px-4 py-3">Berangkat</th>
                        <th className="px-4 py-3">Sisa Seat</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((pkg) => (
                        <tr key={pkg.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3">
                            <img
                              src={getImageUrl(pkg.image_url)}
                              alt={pkg.title}
                              className="w-12 h-10 rounded-lg object-cover border border-slate-200"
                            />
                          </td>
                          <td className="px-4 py-3 font-semibold text-emerald-950">{pkg.title}</td>
                          <td className="px-4 py-3">
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800">
                              {pkg.category === "haji_khusus" ? "Haji Khusus" : "Umroh"}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-medium">
                            {formatCurrency(pkg.price_quad, pkg.currency)}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{formatDate(pkg.departure_date)}</td>
                          <td className="px-4 py-3">{pkg.available_seats} / {pkg.total_seats}</td>
                          <td className="px-4 py-3 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPkg(pkg);
                                setPkgModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(pkg)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeTab === "services" && (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3">Banner</th>
                        <th className="px-4 py-3">Judul Layanan</th>
                        <th className="px-4 py-3">Subjudul</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((srv) => (
                        <tr key={srv.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3">
                            <img
                              src={getImageUrl(srv.image_url)}
                              alt={srv.title}
                              className="w-16 h-10 rounded-lg object-cover border border-slate-200"
                            />
                          </td>
                          <td className="px-4 py-3 font-semibold text-emerald-950">{srv.title}</td>
                          <td className="px-4 py-3 text-slate-600">{srv.subtitle}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                srv.is_active ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {srv.is_active ? "Aktif" : "Nonaktif"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingService(srv);
                                setServiceModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(srv)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeTab === "reasons" && (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3">Judul</th>
                        <th className="px-4 py-3">Deskripsi</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3 font-semibold text-emerald-950">{r.title}</td>
                          <td className="px-4 py-3 text-slate-600 max-w-md truncate">{r.description}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                r.is_active ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {r.is_active ? "Aktif" : "Nonaktif"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingReason(r);
                                setReasonModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(r)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeTab === "guides" && (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3">Foto</th>
                        <th className="px-4 py-3">Nama Pembimbing</th>
                        <th className="px-4 py-3">Jabatan / Peran</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((g) => (
                        <tr key={g.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3">
                            <img
                              src={getImageUrl(g.photo_url)}
                              alt={g.name}
                              className="w-11 h-11 rounded-full object-cover border border-slate-200"
                            />
                          </td>
                          <td className="px-4 py-3 font-semibold text-emerald-950">{g.name}</td>
                          <td className="px-4 py-3 text-slate-600">{g.role_title}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                g.is_active ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {g.is_active ? "Aktif" : "Nonaktif"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingGuide(g);
                                setGuideModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(g)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeTab === "testimonials" && (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3">Nama Jamaah</th>
                        <th className="px-4 py-3">Paket</th>
                        <th className="px-4 py-3">Kota</th>
                        <th className="px-4 py-3">Testimoni</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3 font-semibold">{t.jamaah_name}</td>
                          <td className="px-4 py-3 text-slate-600">{t.package_name}</td>
                          <td className="px-4 py-3 text-slate-600">{t.city}</td>
                          <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{t.quote}</td>
                          <td className="px-4 py-3 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTesti(t);
                                setTestiModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(t)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeTab === "inquiries" && (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3">Nama &amp; Kontak</th>
                        <th className="px-4 py-3">Keperluan</th>
                        <th className="px-4 py-3">Pesan</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((inq) => (
                        <tr key={inq.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3">
                            <p className="font-semibold text-emerald-950">{inq.full_name}</p>
                            <p className="text-xs text-slate-500">{inq.phone}</p>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <span className="font-semibold uppercase">{inq.inquiry_type}</span>
                            {inq.package_title && <p className="text-slate-500">{inq.package_title}</p>}
                          </td>
                          <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{inq.message}</td>
                          <td className="px-4 py-3">
                            <select
                              value={inq.status}
                              onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white font-semibold"
                            >
                              <option value="new">Baru</option>
                              <option value="contacted">Sudah Dihubungi</option>
                              <option value="closed">Selesai</option>
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(inq)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="px-4 pb-4">
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  total={pagination.total}
                  limit={limit}
                  onPageChange={setPage}
                  onLimitChange={setLimit}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      <PackageFormModal
        open={pkgModalOpen}
        initialData={editingPkg}
        onClose={() => setPkgModalOpen(false)}
        onSaved={() => {
          fetchList();
          fetchStats();
        }}
      />

      <TestimonialFormModal
        open={testiModalOpen}
        initialData={editingTesti}
        onClose={() => setTestiModalOpen(false)}
        onSaved={() => {
          fetchList();
          fetchStats();
        }}
      />

      <GuideFormModal
        open={guideModalOpen}
        initialData={editingGuide}
        onClose={() => setGuideModalOpen(false)}
        onSaved={() => {
          fetchList();
        }}
      />

      <ServiceFormModal
        open={serviceModalOpen}
        initialData={editingService}
        onClose={() => setServiceModalOpen(false)}
        onSaved={() => {
          fetchList();
        }}
      />

      <ReasonFormModal
        open={reasonModalOpen}
        initialData={editingReason}
        onClose={() => setReasonModalOpen(false)}
        onSaved={() => {
          fetchList();
        }}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
