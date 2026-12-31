import { useEffect, useRef, useState } from "react";
import { X, Loader2, Upload, Trash2 } from "lucide-react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import toast from "react-hot-toast";
import { requestPost, requestPut } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";
import { getImageUrl } from "@/utils/format";

const DEFAULT_FORM = {
  title: "",
  category: "umroh",
  subcategory: "reguler",
  price_quad: "",
  price_triple: "",
  price_double: "",
  currency: "IDR",
  duration_days: 9,
  departure_date: "2027-03-01",
  airline: "Saudia Airlines",
  departure_city: "Jakarta (CGK) - Bandar Lampung",
  hotel_makkah: "",
  hotel_makkah_star: 5,
  hotel_madinah: "",
  hotel_madinah_star: 5,
  total_seats: 45,
  available_seats: 20,
  image_url: "/images/hero-kaaba.jpg",
  badge: "",
  is_featured: false,
  status: "active",
  description: "",
  facilities: "",
  itinerary: "",
};

const QUILL_MODULES = {
  toolbar: [
    [{ header: [2, 3, false] }],
    ["bold", "italic", "underline"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "clean"],
  ],
};

export default function PackageFormModal({ open, initialData, onClose, onSaved }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        ...DEFAULT_FORM,
        ...initialData,
        departure_date: initialData.departure_date
          ? String(initialData.departure_date).slice(0, 10)
          : "2027-03-01",
        is_featured: Boolean(initialData.is_featured),
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [initialData, open]);

  useEffect(() => {
    if (imageFile) {
      const objectUrl = URL.createObjectURL(imageFile);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreviewUrl(form.image_url ? getImageUrl(form.image_url) : "");
    return undefined;
  }, [imageFile, form.image_url]);

  const handleRemoveImage = () => {
    if (imageFile) {
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } else {
      setForm((prev) => ({ ...prev, image_url: "" }));
    }
  };

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.price_quad) {
      toast.error("Judul paket dan harga Quad wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (key === "is_featured") {
          payload.append(key, val ? "1" : "0");
        } else if (val !== null && val !== undefined) {
          payload.append(key, val);
        }
      });
      if (imageFile) {
        payload.append("image", imageFile);
      }

      if (initialData?.id) {
        await requestPut(API_ENDPOINTS.PACKAGES.UPDATE(initialData.id), payload);
        toast.success("Paket berhasil diperbarui!");
      } else {
        await requestPost(API_ENDPOINTS.PACKAGES.CREATE, payload);
        toast.success("Paket baru berhasil ditambahkan!");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan paket.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100">
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between z-10">
          <h3 className="font-display font-bold text-xl text-emerald-950">
            {initialData ? "Edit Paket Perjalanan" : "Tambah Paket Baru"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Paket *</label>
              <input
                type="text"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="umroh">Paket Umroh</option>
                <option value="haji_khusus">Paket Haji Khusus</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subkategori</label>
              <select
                name="subcategory"
                value={form.subcategory}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="reguler">Reguler</option>
                <option value="plus_wisata">Plus Wisata</option>
                <option value="vip">VIP</option>
                <option value="haji_khusus">Haji Khusus PIHK</option>
                <option value="furoda">Haji Furoda</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mata Uang</label>
              <select
                name="currency"
                value={form.currency}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="IDR">IDR (Rupiah)</option>
                <option value="USD">USD (Dolar AS)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="active">Aktif</option>
                <option value="full">Penuh</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Harga Quad *</label>
              <input
                type="number"
                name="price_quad"
                required
                value={form.price_quad}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Harga Triple</label>
              <input
                type="number"
                name="price_triple"
                value={form.price_triple}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Harga Double</label>
              <input
                type="number"
                name="price_double"
                value={form.price_double}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Durasi (Hari)</label>
              <input
                type="number"
                name="duration_days"
                value={form.duration_days}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Berangkat</label>
              <input
                type="date"
                name="departure_date"
                value={form.departure_date}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Maskapai</label>
              <input
                type="text"
                name="airline"
                value={form.airline}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hotel Makkah</label>
              <input
                type="text"
                name="hotel_makkah"
                value={form.hotel_makkah}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hotel Madinah</label>
              <input
                type="text"
                name="hotel_madinah"
                value={form.hotel_madinah}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Seat</label>
              <input
                type="number"
                name="total_seats"
                value={form.total_seats}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sisa Seat</label>
              <input
                type="number"
                name="available_seats"
                value={form.available_seats}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Badge Promo</label>
              <input
                type="text"
                name="badge"
                value={form.badge || ""}
                onChange={handleChange}
                placeholder="Contoh: Best Seller"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <div className="sm:col-span-2 space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">
                Gambar Paket
              </label>

              {previewUrl && (
                <div className="relative w-full max-w-sm rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                  <img
                    src={previewUrl}
                    alt="Preview Paket"
                    className="w-full h-44 object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    title="Hapus Gambar"
                    className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600/90 text-white text-xs font-semibold hover:bg-red-700 shadow"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              )}

              <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 cursor-pointer hover:bg-emerald-50 w-full max-w-sm">
                <Upload className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="truncate text-xs text-slate-700">
                  {imageFile ? imageFile.name : "Pilih / Ganti Gambar (JPG, PNG, WEBP)"}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div className="sm:col-span-2 flex items-center gap-2">
              <input
                id="is_featured"
                type="checkbox"
                name="is_featured"
                checked={form.is_featured}
                onChange={handleChange}
                className="w-4 h-4 text-emerald-700 rounded"
              />
              <label htmlFor="is_featured" className="text-xs font-semibold text-slate-700">
                Tampilkan sebagai Paket Unggulan di Beranda
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Program</label>
              <div className="rounded-xl overflow-hidden border border-slate-200 [&_.ql-toolbar]:border-0 [&_.ql-toolbar]:border-b [&_.ql-toolbar]:border-slate-200 [&_.ql-container]:border-0 [&_.ql-editor]:min-h-[140px]">
                <ReactQuill
                  theme="snow"
                  modules={QUILL_MODULES}
                  value={form.description || ""}
                  onChange={(val) => setForm((p) => ({ ...p, description: val }))}
                  placeholder="Tulis deskripsi lengkap program umroh/haji..."
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fasilitas (pisahkan dengan tanda | )
              </label>
              <textarea
                name="facilities"
                rows={2}
                value={form.facilities || ""}
                onChange={handleChange}
                placeholder="Tiket Pesawat PP|Visa Umroh Resmi|Hotel Bintang 5"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-900 text-white font-semibold hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{saving ? "Menyimpan..." : "Simpan Paket"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
