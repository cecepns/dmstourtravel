import { useEffect, useState } from "react";

const SLIDES = [
  {
    src: "/images/hero-kaaba.jpg",
    alt: "Masjidil Haram Makkah",
  },
  {
    src: "/images/madinah-nabawi.jpg",
    alt: "Masjid Nabawi Madinah",
  },
  {
    src: "/images/umroh-turki.jpg",
    alt: "Umroh Plus Turki",
  },
  {
    src: "/images/haji-vip.jpg",
    alt: "Haji Khusus VIP",
  },
];

export default function HeroSlideshow({ children }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-[78vh] flex items-center bg-emerald-950 overflow-hidden">
      {/* Animated Ken Burns Slides */}
      {SLIDES.map((slide, idx) => {
        const isActive = idx === current;
        return (
          <div
            key={slide.src}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              isActive ? "opacity-100 z-0" : "opacity-0 pointer-events-none"
            }`}
          >
            <img
              key={isActive ? `active-${current}` : slide.src}
              src={slide.src}
              alt={slide.alt}
              className={`w-full h-full object-cover opacity-55 ${
                isActive ? "animate-kenburns" : ""
              }`}
            />
          </div>
        );
      })}

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/65 to-emerald-950/30 z-[1]" />

      {/* Content */}
      <div className="relative z-[2] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 w-full">
        {children}
      </div>

      {/* Minimal Centered Slide Indicators (well above overlapping cards) */}
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-[3] flex items-center gap-2">
        {SLIDES.map((s, idx) => (
          <button
            key={s.src}
            type="button"
            onClick={() => setCurrent(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === current
                ? "w-8 bg-gold-400"
                : "w-2 bg-white/35 hover:bg-white/65"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
