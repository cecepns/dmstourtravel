import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "swiper/css";
import "swiper/css/pagination";
import { getImageUrl } from "@/utils/format";

export default function GuidesSlider({ guides = [] }) {
  const swiperRef = useRef(null);

  if (!guides || guides.length === 0) return null;

  const canLoop = guides.length > 3;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h2 className="font-bold text-2xl sm:text-3xl text-slate-900 text-center mb-10">
        Pembimbing Bersertifikat Resmi
      </h2>

      <div className="relative">
        {guides.length > 1 && (
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Pembimbing Sebelumnya"
            className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-emerald-900 hover:bg-emerald-900 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <Swiper
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          modules={[Pagination, Autoplay]}
          spaceBetween={20}
          slidesPerView={1.2}
          loop={canLoop}
          autoplay={{ delay: 3500, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="pb-10 [&_.swiper-pagination-bullet-active]:bg-emerald-900"
        >
          {guides.map((g) => (
            <SwiperSlide key={g.id}>
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="aspect-square bg-white overflow-hidden">
                  <img
                    src={getImageUrl(g.photo_url)}
                    alt={g.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-4 border-t border-slate-100 bg-white">
                  <p className="font-bold text-sm text-emerald-950 truncate">{g.name}</p>
                  {g.role_title && (
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{g.role_title}</p>
                  )}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {guides.length > 1 && (
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Pembimbing Berikutnya"
            className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-emerald-900 hover:bg-emerald-900 hover:text-white transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </section>
  );
}
