const warna = {
  menunggu: 'bg-yellow-100 text-yellow-800',
  disetujui: 'bg-green-100 text-green-800',
  ditolak: 'bg-red-100 text-red-800',
  dibatalkan: 'bg-gray-200 text-gray-700',
  selesai: 'bg-blue-100 text-blue-800',
  tersedia: 'bg-green-100 text-green-800',
  digunakan: 'bg-orange-100 text-orange-800',
}

// Lencana status berwarna. Contoh: <Lencana status="disetujui" />
export default function Lencana({ status, children }) {
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize whitespace-nowrap ${warna[status] || 'bg-gray-100 text-gray-700'}`}>
      {children || status}
    </span>
  )
}