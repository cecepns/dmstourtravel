import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { COMPANY_INFO } from "@/utils/format";

const NAV_LINKS = [
  { to: "/", label: "Beranda" },
  { to: "/paket-umroh", label: "Paket Umroh" },
  { to: "/paket-haji-khusus", label: "Paket Haji Khusus" },
  { to: "/alamat-kantor", label: "Alamat Kantor" },
  { to: "/hubungi-kami", label: "Hubungi Kami" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 w-full transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-md border-b border-emerald-100"
            : "bg-white border-b border-emerald-100/80 shadow-sm"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between transition-all duration-300 ${
              scrolled ? "h-14 md:h-16" : "h-16 md:h-20"
            }`}
          >
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src="/logo.png"
                alt={COMPANY_INFO.shortName}
                className={`rounded-full object-contain border border-emerald-200 bg-white p-0.5 shadow-sm group-hover:scale-105 transition-all duration-300 ${
                  scrolled ? "w-9 h-9 md:w-10 md:h-10" : "w-11 h-11 md:w-12 md:h-12"
                }`}
              />
              <div>
                <p className="font-bold text-base md:text-lg text-emerald-950 leading-tight tracking-tight">
                  DMS Tour &amp; Travel
                </p>
                <p className="text-[11px] font-medium text-gold-600 uppercase tracking-wider">
                  Daanish Mika Salsa
                </p>
              </div>
            </Link>

            {/* Desktop Links */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? "bg-emerald-900 text-white shadow-sm"
                        : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg text-emerald-900 hover:bg-emerald-50 transition-colors"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            mobileOpen ? "max-h-80 border-t border-emerald-100" : "max-h-0"
          }`}
        >
          <div className="px-4 py-4 space-y-1.5 bg-white">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-emerald-900 text-white"
                      : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </header>
      {/* Spacer for fixed header */}
      <div className="h-16 md:h-20" />
    </>
  );
}
