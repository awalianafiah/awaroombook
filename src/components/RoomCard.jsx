import { Link } from 'react-router-dom'

export default function RoomCard({ room, to }) {
  const tersedia = room.status === 'tersedia'

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-brand-ice border-t-4 border-t-brand-sky hover:shadow-md hover:-translate-y-0.5 transition">
      <div className="h-28 bg-brand-mist flex items-center justify-center">
        <span className="bg-white text-brand-navy font-bold px-4 py-1.5 rounded-full shadow-sm">
          {room.kode}
        </span>
      </div>

      <div className="p-5">
        <h3 className="font-semibold text-lg text-brand-navy">{room.nama}</h3>
        <p className="text-sm text-gray-600">
          {room.gedung} • Lantai {room.lantai} • {room.kapasitas} orang
        </p>

        <div className="flex flex-wrap gap-1.5 my-3">
          {room.fasilitas.map((f) => (
            <span key={f} className="text-xs bg-brand-sky/20 text-brand-navy px-2.5 py-1 rounded-full">
              {f}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              tersedia ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {tersedia ? 'Tersedia' : 'Sedang digunakan'}
          </span>
          <Link to={to} className="text-sm text-brand-navy font-semibold hover:underline">
            Lihat Detail →
          </Link>
        </div>
      </div>
    </div>
  )
}