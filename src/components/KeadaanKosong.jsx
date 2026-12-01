import Ikon from './Ikon'

// Tampilan saat data kosong, supaya halaman tidak terlihat polos
export default function KeadaanKosong({ ikon = 'clipboard', judul, teks, children }) {
  return (
    <div className="flex flex-col items-center text-center py-12 px-6">
      <span className="w-16 h-16 rounded-2xl bg-brand-mist text-brand-sky flex items-center justify-center mb-4">
        <Ikon nama={ikon} className="w-8 h-8" />
      </span>
      <h3 className="font-bold text-brand-navy">{judul}</h3>
      {teks && <p className="text-sm text-gray-600 mt-1 max-w-sm">{teks}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}