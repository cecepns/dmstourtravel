import { useEffect, useState } from "react";
import { X, Loader2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { requestPost, requestPut } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";

const DEFAULT_FORM = {
  title: "",
  subtitle: "",
  link_url: "/paket-umroh",
  image_url: "/images/hero-kaaba.jpg",
  is_active: true,
};

export default function ServiceFormModal({ open, initialData, onClose, onSaved }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm({
        ...DEFAULT_FORM,
        ...initialData,
        is_active: Boolean(initialData.is_active),
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setImageFile(null);
  }, [initialData, open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Judul layanan wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("title", form.title);
      payload.append("subtitle", form.subtitle || "");
      payload.append("link_url", form.link_url || "/paket-umroh");
      payload.append("image_url", form.image_url);
      payload.append("is_active", form.is_active ? "1" : "0");
      if (imageFile) {
        payload.append("image", imageFile);
      }

      if (initialData?.id) {
        await requestPut(API_ENDPOINTS.SERVICES.UPDATE(initialData.id), payload);
        toast.success("Layanan berhasil diperbarui!");
      } else {
        await requestPost(API_ENDPOINTS.SERVICES.CREATE, payload);
        toast.success("Layanan baru berhasil ditambahkan!");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan layanan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-lg text-emerald-950">
            {initialData ? "Edit Layanan" : "Tambah Layanan Baru"}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Judul Layanan *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Contoh: Umroh Reguler & VIP"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subjudul Singkat
            </label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
              placeholder="Contoh: Bimbingan Sesuai Sunnah"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Link Tujuan
            </label>
            <select
              value={form.link_url}
              onChange={(e) => setForm((p) => ({ ...p, link_url: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="/paket-umroh">Halaman Paket Umroh</option>
              <option value="/paket-haji-khusus">Halaman Haji Khusus</option>
              <option value="/hubungi-kami">Halaman Hubungi Kami</option>
              <option value="/alamat-kantor">Halaman Alamat Kantor</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Upload Banner Layanan (Opsional)
            </label>
            <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 cursor-pointer hover:bg-emerald-50">
              <Upload className="w-4 h-4 text-emerald-700" />
              <span className="truncate text-xs text-slate-700">
                {imageFile ? imageFile.name : "Pilih file JPG/PNG/WEBP"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="service_active"
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
              className="w-4 h-4 text-emerald-700 rounded"
            />
            <label htmlFor="service_active" className="text-xs font-semibold text-slate-700">
              Tampilkan di halaman Beranda
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-900 text-white font-semibold"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Simpan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
