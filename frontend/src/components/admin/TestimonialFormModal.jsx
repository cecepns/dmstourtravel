import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { requestPost, requestPut } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";

const DEFAULT_FORM = {
  jamaah_name: "",
  package_name: "",
  city: "Bandar Lampung",
  rating: 5,
  quote: "",
  departure_year: "2026",
  is_active: true,
};

export default function TestimonialFormModal({ open, initialData, onClose, onSaved }) {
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
    if (!form.jamaah_name.trim() || !form.package_name.trim() || !form.quote.trim()) {
      toast.error("Nama jamaah, nama paket, dan testimoni wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      if (initialData?.id) {
        await requestPut(API_ENDPOINTS.TESTIMONIALS.UPDATE(initialData.id), form);
        toast.success("Testimoni berhasil diperbarui!");
      } else {
        await requestPost(API_ENDPOINTS.TESTIMONIALS.CREATE, form);
        toast.success("Testimoni berhasil ditambahkan!");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan testimoni.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-emerald-950">
            {initialData ? "Edit Testimoni" : "Tambah Testimoni Jamaah"}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Jamaah *</label>
            <input
              type="text"
              required
              value={form.jamaah_name}
              onChange={(e) => setForm((p) => ({ ...p, jamaah_name: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Paket *</label>
            <input
              type="text"
              required
              value={form.package_name}
              onChange={(e) => setForm((p) => ({ ...p, package_name: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kota Asal</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun</label>
              <input
                type="text"
                value={form.departure_year}
                onChange={(e) => setForm((p) => ({ ...p, departure_year: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Testimoni *</label>
            <textarea
              rows={3}
              required
              value={form.quote}
              onChange={(e) => setForm((p) => ({ ...p, quote: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
            />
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
