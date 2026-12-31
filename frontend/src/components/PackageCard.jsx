import { Link } from "react-router-dom";
import { Calendar, Clock } from "lucide-react";
import { formatCurrency, formatDate, getImageUrl } from "@/utils/format";

export default function PackageCard({ pkg }) {
  return (
    <Link
      to={`/paket/${pkg.slug || pkg.id}`}
      className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col"
    >
      {/* Poster Image */}
      <div className="relative h-60 overflow-hidden bg-emerald-950">
        <img
          src={getImageUrl(pkg.image_url)}
          alt={pkg.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {pkg.badge && (
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-gold-500 text-white shadow">
            {pkg.badge}
          </span>
        )}

        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-sm text-white text-xs font-medium flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {pkg.duration_days} Hari
        </span>
      </div>

      {/* Simple Clean Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 text-xs font-medium">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatDate(pkg.departure_date)}</span>
          </div>

          <h3 className="font-semibold text-base text-slate-900 line-clamp-2 group-hover:text-emerald-800 transition-colors">
            {pkg.title}
          </h3>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-500">Mulai dari</p>
            <p className="text-base font-bold text-emerald-900">
              {formatCurrency(pkg.price_quad, pkg.currency)}
            </p>
          </div>
          <span className="text-xs font-semibold text-gold-600 group-hover:underline">
            Detail →
          </span>
        </div>
      </div>
    </Link>
  );
}
