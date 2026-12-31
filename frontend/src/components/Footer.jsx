import { Link } from "react-router-dom";
import { MapPin, Phone, Clock, ExternalLink } from "lucide-react";
import { COMPANY_INFO } from "@/utils/format";
import { useSiteSettings } from "@/context/SettingsContext";

function InstagramIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm9.1 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z" />
    </svg>
  );
}

function TikTokIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3 15.28 6.34 6.34 0 0 0 9.34 21.62a6.34 6.34 0 0 0 6.34-6.34V8.7a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-.85-.13z" />
    </svg>
  );
}

function FacebookIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 22v-8h2.7l.4-3H13.5V9.1c0-.87.24-1.46 1.5-1.46h1.6V5c-.28-.04-1.24-.12-2.36-.12-2.34 0-3.94 1.43-3.94 4.05V11H7.6v3h2.7v8h3.2z" />
    </svg>
  );
}

export default function Footer() {
  const { settings: social, getWhatsAppUrl } = useSiteSettings();

  return (
    <footer className="bg-emerald-950 text-emerald-100 border-t border-emerald-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand & Social Media */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt={COMPANY_INFO.shortName}
                className="w-12 h-12 rounded-full bg-white p-0.5 object-contain"
              />
              <div>
                <h3 className="font-bold text-lg text-white">
                  {COMPANY_INFO.name}
                </h3>
                <p className="text-xs text-gold-400 font-medium tracking-wider uppercase">
                  {COMPANY_INFO.subtitle}
                </p>
              </div>
            </div>
            <p className="text-sm text-emerald-200/90 leading-relaxed">
              Penyelenggara resmi perjalanan ibadah Umroh dan Haji Khusus yang mengutamakan amanah dan kenyamanan.
            </p>

            {/* Social Media Links */}
            <div className="flex items-center gap-2.5 pt-1">
              {social.instagram_url && (
                <a
                  href={social.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-emerald-900 hover:bg-gold-500 text-white flex items-center justify-center transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
              {social.tiktok_url && (
                <a
                  href={social.tiktok_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="w-9 h-9 rounded-full bg-emerald-900 hover:bg-gold-500 text-white flex items-center justify-center transition-colors"
                >
                  <TikTokIcon className="w-4 h-4" />
                </a>
              )}
              {social.facebook_url && (
                <a
                  href={social.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-emerald-900 hover:bg-gold-500 text-white flex items-center justify-center transition-colors"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              Menu Utama
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-gold-300 transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/paket-umroh" className="hover:text-gold-300 transition-colors">
                  Paket Umroh
                </Link>
              </li>
              <li>
                <Link to="/paket-haji-khusus" className="hover:text-gold-300 transition-colors">
                  Paket Haji Khusus
                </Link>
              </li>
              <li>
                <Link to="/alamat-kantor" className="hover:text-gold-300 transition-colors">
                  Alamat Kantor
                </Link>
              </li>
              <li>
                <Link to="/hubungi-kami" className="hover:text-gold-300 transition-colors">
                  Hubungi Kami
                </Link>
              </li>
            </ul>
          </div>

          {/* Office & Sharelok */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="font-semibold text-white text-sm uppercase tracking-wider">
              Kantor Pusat &amp; Layanan Jamaah
            </h4>
            <div className="space-y-3 text-sm text-emerald-200/90">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-white">{COMPANY_INFO.name}</p>
                  <p>{social.office_address || COMPANY_INFO.address}</p>
                  <a
                    href={social.sharelok_url || COMPANY_INFO.sharelokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-1.5 text-gold-300 hover:text-gold-200 font-medium"
                  >
                    <span>Buka Google Maps / Sharelok</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-gold-400 shrink-0" />
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold-300 transition-colors"
                >
                  WhatsApp &amp; Telepon: {social.phone_display || COMPANY_INFO.phoneDisplay}
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-gold-400 shrink-0" />
                <span>{COMPANY_INFO.operatingHours}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-emerald-900 text-center text-xs text-emerald-300/80">
          <p>
            © {new Date().getFullYear()} {COMPANY_INFO.name} ({COMPANY_INFO.subtitle}). Hak Cipta Dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}
