import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { requestGet } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";
import { COMPANY_INFO } from "@/utils/format";

const DEFAULT_SETTINGS = {
  instagram_url: "https://instagram.com/dmstourtravel",
  tiktok_url: "https://tiktok.com/@dmstourtravel",
  facebook_url: "https://facebook.com/dmstourtravel",
  whatsapp_number: COMPANY_INFO.whatsappNumber,
  phone_display: COMPANY_INFO.phoneDisplay,
  office_address: COMPANY_INFO.address,
  sharelok_url: COMPANY_INFO.sharelokUrl,
  maps_embed_url:
    "https://maps.google.com/maps?q=Jl.%20Jend.%20Ryacudu%20No.%2024D%20Way%20Dadi%20Sukarame%20Bandar%20Lampung&t=&z=16&ie=UTF8&iwloc=&output=embed",
  company_vision: COMPANY_INFO.vision,
  company_missions: COMPANY_INFO.missions.join("\n"),
  haji_hero_title: "Mau Ibadah Haji Tanpa Harus Menunggu Puluhan Tahun?",
  haji_hero_subtitle:
    "Wujudkan impian ibadah Haji bersama PT. DMS TOUR & TRAVEL dengan pelayanan terbaik, porsi resmi Kemenag, dan penuh kenyamanan.",
  haji_seat_title: "Amankan Porsi Haji Khusus Anda Mulai Sekarang",
  haji_seat_subtitle:
    "Wujudkan impian ke Baitullah bersama keluarga dengan skema pendaftaran resmi dan transparan dalam mata uang Rupiah (IDR).",
  haji_included: [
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
  ].join("\n"),
  haji_excluded: [
    "Tiket penerbangan domestik dari/ke bandara keberangkatan",
    "Kelebihan bagasi (excess baggage) sesuai ketentuan maskapai",
    "Pengeluaran pribadi (laundry, telepon, minibar, dll)",
    "Layanan kursi roda & jasa pendorong khusus",
    "Biaya administrasi pindah PIN PIHK & pengurusan dokumen pribadi",
    "Upgrade tiket pesawat ke Business Class atau upgrade kamar transit",
    "DAM Haji / Qurban & agenda tour di luar program resmi",
  ].join("\n"),
  haji_payment_step1: "Setoran Awal Porsi Resmi (mulai Rp 75.000.000 / pax)",
  haji_payment_step2: "Pelunasan 1-2 Tahun Sebelum Keberangkatan",
};

const SettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  refreshSettings: () => {},
  getWhatsAppUrl: () => "",
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await requestGet(API_ENDPOINTS.SETTINGS.GET);
      if (res?.data) {
        setSettings((prev) => ({
          ...prev,
          ...res.data,
          whatsapp_number: res.data.whatsapp_number || prev.whatsapp_number,
          phone_display: res.data.phone_display || prev.phone_display,
        }));
      }
    } catch {
      // keep defaults
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const getWhatsAppUrl = useCallback(
    (message) => {
      const cleanNumber = String(settings.whatsapp_number || COMPANY_INFO.whatsappNumber).replace(/\D/g, "");
      const normalized = cleanNumber.startsWith("0") ? `62${cleanNumber.slice(1)}` : cleanNumber;
      const encoded = encodeURIComponent(
        message || "Assalamu'alaikum, saya ingin konsultasi paket Umroh / Haji Khusus PT. DMS Tour & Travel."
      );
      return `https://wa.me/${normalized}?text=${encoded}`;
    },
    [settings.whatsapp_number]
  );

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings, getWhatsAppUrl }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SettingsContext);
}
