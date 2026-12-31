import { useState } from "react";
import { Send, Phone, MapPin, Clock, CheckCircle2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { requestPost } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";
import { COMPANY_INFO } from "@/utils/format";
import { useSiteSettings } from "@/context/SettingsContext";

const INITIAL_FORM = {
  full_name: "",
  phone: "",
  email: "",
  inquiry_type: "konsultasi",
  pax_count: 1,
  package_title: "",
  message: "",
};

export default function ContactPage() {
  const { settings } = useSiteSettings();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.phone.trim() || !form.message.trim()) {
      toast.error("Nama lengkap, nomor WhatsApp, dan pesan wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      await requestPost(API_ENDPOINTS.INQUIRIES.CREATE, {
        ...form,
        pax_count: Number(form.pax_count) || 1,
      });
      toast.success("Pesan konsultasi Anda berhasil dikirim!");
      setSubmitted(true);
      setForm(INITIAL_FORM);
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal mengirim pesan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Banner with Animated Background */}
      <section className="relative bg-emerald-950 py-16 text-white overflow-hidden">
        <img
          src="/images/hero-kaaba.jpg"
          alt="Hubungi PT. DMS Tour & Travel"
          className="absolute inset-0 w-full h-full object-cover opacity-35 animate-kenburns"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/75 to-emerald-950/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
            Layanan Konsultasi 24/7
          </span>
          <h1 className="font-bold text-3xl sm:text-5xl mt-2">
            Hubungi Kami
          </h1>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Info Card (No duplicate WA button) */}
          <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5 text-sm">
            <h2 className="font-bold text-lg text-emerald-950 pb-3 border-b border-slate-100">
              Informasi Kantor
            </h2>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Telepon / Hotline</p>
                <p className="font-semibold text-slate-900">
                  {settings.phone_display || COMPANY_INFO.phoneDisplay}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Jam Operasional</p>
                <p className="font-semibold text-slate-900">{COMPANY_INFO.operatingHours}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Alamat Kantor</p>
                <p className="text-slate-700 leading-relaxed">
                  {settings.office_address || COMPANY_INFO.address}
                </p>
              </div>
            </div>
          </div>

          {/* Clean Inquiry Form */}
          <div className="lg:col-span-8 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <h2 className="font-bold text-xl sm:text-2xl text-emerald-950 mb-6">
              Formulir Konsultasi &amp; Pendaftaran
            </h2>

            {submitted && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-900 text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>Jazakumullah khairan! Pesan Anda sudah kami terima dan akan segera ditindaklanjuti.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    required
                    value={form.full_name}
                    onChange={handleChange}
                    placeholder="Contoh: H. Ahmad Fauzi"
                    className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nomor Telepon / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="08xxxxxxxxxx"
                    className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email (Opsional)
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="email@anda.com"
                    className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Keperluan
                  </label>
                  <select
                    name="inquiry_type"
                    value={form.inquiry_type}
                    onChange={handleChange}
                    className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="konsultasi">Konsultasi Umroh</option>
                    <option value="pendaftaran">Pendaftaran Jamaah</option>
                    <option value="haji_khusus">Konsultasi Haji Khusus</option>
                    <option value="kerjasama">Kerjasama / Grup</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Jumlah Jamaah
                  </label>
                  <input
                    type="number"
                    name="pax_count"
                    min="1"
                    value={form.pax_count}
                    onChange={handleChange}
                    className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Paket yang Diminati (Opsional)
                </label>
                <input
                  type="text"
                  name="package_title"
                  value={form.package_title}
                  onChange={handleChange}
                  placeholder="Contoh: Umroh Reguler 9 Hari / Haji Khusus VIP"
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Pesan / Pertanyaan *
                </label>
                <textarea
                  name="message"
                  required
                  rows={4}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tuliskan rencana keberangkatan atau pertanyaan Anda..."
                  className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60 transition-colors shadow"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Mengirim...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Kirim Konsultasi</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
