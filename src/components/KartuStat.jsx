import Ikon from './Ikon'

// Kartu angka dengan garis warna di kiri, gaya sama dengan statistik Overview
export default function KartuStat({ label, nilai, warna = 'bg-brand-navy', ikon }) {
  return (
    <div className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-brand-ice p-4 pl-5 hover:shadow-md transition">
      <span className={`absolute left-0 top-0 bottom-0 w-1.5 ${warna}`} />
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-2xl font-bold text-brand-navy">{nilai}</p>
          <p className="text-xs text-gray-600">{label}</p>
        </div>
        {ikon && (
          <span className="w-10 h-10 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center">
            <Ikon nama={ikon} className="w-5 h-5" />
          </span>
        )}
      </div>
    </div>
  )
}