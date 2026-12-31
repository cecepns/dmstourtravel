import { useEffect, useState } from "react";
import { X, Loader2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { requestPost, requestPut } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";

const DEFAULT_FORM = {
  name: "",
  role_title: "Pembimbing Ibadah Bersertifikat",
  photo_url: "/guides/ustaz-1.jpg",
  is_active: true,
};

export default function GuideFormModal({ open, initialData, onClose, onSaved }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [photoFile, setPhotoFile] = useState(null);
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
    setPhotoFile(null);
  }, [initialData, open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Nama pembimbing wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("name", form.name);
      payload.append("role_title", form.role_title);
      payload.append("photo_url", form.photo_url);
      payload.append("is_active", form.is_active ? "1" : "0");
      if (photoFile) {
        payload.append("photo", photoFile);
      }

      if (initialData?.id) {
        await requestPut(API_ENDPOINTS.GUIDES.UPDATE(initialData.id), payload);
        toast.success("Data pembimbing berhasil diperbarui!");
      } else {
        await requestPost(API_ENDPOINTS.GUIDES.CREATE, payload);
        toast.success("Pembimbing baru berhasil ditambahkan!");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan data pembimbing.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-lg text-emerald-950">
            {initialData ? "Edit Pembimbing" : "Tambah Pembimbing Baru"}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Pembimbing / Ustadz *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Contoh: Ust. H. Ahmad Fauzi, Lc."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Jabatan / Peran
            </label>
            <input
              type="text"
              value={form.role_title}
              onChange={(e) => setForm((p) => ({ ...p, role_title: e.target.value }))}
              placeholder="Pembimbing Ibadah Bersertifikat"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Upload Foto Baru (Opsional)
            </label>
            <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 cursor-pointer hover:bg-emerald-50">
              <Upload className="w-4 h-4 text-emerald-700" />
              <span className="truncate text-xs text-slate-700">
                {photoFile ? photoFile.name : "Pilih file JPG/PNG/WEBP"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="guide_active"
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
              className="w-4 h-4 text-emerald-700 rounded"
            />
            <label htmlFor="guide_active" className="text-xs font-semibold text-slate-700">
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
