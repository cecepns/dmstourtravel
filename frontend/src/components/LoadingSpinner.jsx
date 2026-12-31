import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ text = "Memuat data..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-emerald-800">
      <Loader2 className="w-8 h-8 animate-spin mb-3" />
      <p className="text-sm font-medium text-slate-600">{text}</p>
    </div>
  );
}
