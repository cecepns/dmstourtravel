import { SearchX } from "lucide-react";

export default function EmptyState({
  title = "Data Tidak Ditemukan",
  description = "Silakan ubah kata kunci pencarian atau filter yang Anda gunakan.",
}) {
  return (
    <div className="text-center py-14 px-6 bg-white rounded-2xl border border-dashed border-emerald-200">
      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-700">
        <SearchX className="w-6 h-6" />
      </div>
      <h3 className="font-semibold text-slate-800 text-base">{title}</h3>
      <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">{description}</p>
    </div>
  );
}
