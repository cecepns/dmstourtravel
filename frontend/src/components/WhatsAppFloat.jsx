import WhatsAppIcon from "@/components/WhatsAppIcon";
import { useSiteSettings } from "@/context/SettingsContext";

export default function WhatsAppFloat() {
  const { getWhatsAppUrl } = useSiteSettings();

  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp DMS Tour & Travel"
      title="Chat WhatsApp"
      className="fixed bottom-5 right-5 z-40 w-14 h-14 flex items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl hover:bg-[#1ebe5d] hover:scale-105 transition-all"
    >
      <WhatsAppIcon className="w-7 h-7" />
    </a>
  );
}
