import { useRef } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "swiper/css";
import "swiper/css/pagination";
import { getImageUrl } from "@/utils/format";

export default function ServicesSlider({ services = [] }) {
  const swiperRef = useRef(null);

  if (!services || services.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14" data-aos="fade-up">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h2 className="font-bold text-2xl sm:text-3xl text-slate-900">
          Banyak Layanan yang Kami Berikan
        </h2>
      </div>

      <div className="relative">
        {services.length > 1 && (
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Layanan Sebelumnya"
            className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-emerald-600 text-white shadow-lg items-center justify-center hover:bg-emerald-700 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <Swiper
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          modules={[Pagination, Autoplay]}
          spaceBetween={16}
          slidesPerView={1.15}
          loop={services.length > 3}
          autoplay={{ delay: 4000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="pb-10 [&_.swiper-pagination-bullet-active]:bg-emerald-900"
        >
          {services.map((srv) => (
            <SwiperSlide key={srv.id}>
              <Link
                to={srv.link_url || "/paket-umroh"}
                className="group block relative rounded-2xl overflow-hidden aspect-[16/10] bg-emerald-950 shadow-sm hover:shadow-xl transition-all border border-slate-200"
              >
                <img
                  src={getImageUrl(srv.image_url)}
                  alt={srv.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/35 to-transparent" />
                <div className="absolute top-3 right-3">
                  <img
                    src="/logo.png"
                    alt="DMS"
                    className="w-8 h-8 rounded-full bg-white/95 p-0.5 object-contain shadow"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
                  <h3 className="font-bold text-base sm:text-lg text-gold-300 leading-snug">
                    {srv.title}
                  </h3>
                  {srv.subtitle && (
                    <p className="text-xs text-emerald-50/90 mt-0.5 line-clamp-1">
                      {srv.subtitle}
                    </p>
                  )}
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>

        {services.length > 1 && (
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Layanan Berikutnya"
            className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-emerald-600 text-white shadow-lg items-center justify-center hover:bg-emerald-700 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </section>
  );
}
