import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { requestPost, requestPut } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";

const DEFAULT_FORM = {
  title: "",
  description: "",
  icon_name: "ShieldCheck",
  is_active: true,
};

const ICON_OPTIONS = [
  { value: "ShieldCheck", label: "Perisai Resmi (Shield)" },
  { value: "CheckCircle2", label: "Centang (Check)" },
  { value: "Building2", label: "Hotel / Gedung" },
  { value: "HeartHandshake", label: "Pendampingan / Amanah" },
  { value: "Plane", label: "Pesawat / Penerbangan" },
  { value: "Award", label: "Penghargaan / Kualitas" },
];

export default function ReasonFormModal({ open, initialData, onClose, onSaved }) {
  const [form, setForm] = useState(DEFAULT_FORM);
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
  }, [initialData, open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Judul dan deskripsi alasan wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      if (initialData?.id) {
        await requestPut(API_ENDPOINTS.REASONS.UPDATE(initialData.id), form);
        toast.success("Data berhasil diperbarui!");
      } else {
        await requestPost(API_ENDPOINTS.REASONS.CREATE, form);
        toast.success("Alasan memilih berhasil ditambahkan!");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-lg text-emerald-950">
            {initialData ? "Edit Alasan Memilih" : "Tambah Alasan Memilih"}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Judul *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Contoh: Berizin Resmi Kemenag RI"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Ikon</label>
            <select
              value={form.icon_name}
              onChange={(e) => setForm((p) => ({ ...p, icon_name: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Penjelasan singkat keunggulan..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="reason_active"
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
              className="w-4 h-4 text-emerald-700 rounded"
            />
            <label htmlFor="reason_active" className="text-xs font-semibold text-slate-700">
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
