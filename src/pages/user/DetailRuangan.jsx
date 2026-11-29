import { Link, useParams } from 'react-router-dom'
import { getRooms } from '../../utils/rooms'
import { getRoomSchedule } from '../../utils/bookings'

export default function DetailRuangan() {
  const rooms = getRooms()
  const { id } = useParams()
  const room = rooms.find((r) => r.id === Number(id))
  const user = JSON.parse(localStorage.getItem('user'))

  if (!room) {
    return <p className="text-gray-500">Ruangan tidak ditemukan.</p>
  }

  const jadwal = getRoomSchedule(room.id)
  const tersedia = room.status === 'tersedia'
  const tujuanBooking = user ? `/user/booking/${room.id}` : '/login'

  return (
    <div className="max-w-3xl">
      <Link to={user ? '/user/cari' : '/'} className="text-sm text-brand-navy hover:underline">
        ← Kembali
      </Link>

      <div className="bg-white rounded-xl shadow overflow-hidden mt-3">
        <div className="h-48 bg-brand-sky/30 flex items-center justify-center text-3xl font-bold text-brand-navy">
          {room.kode}
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl font-bold text-brand-navy">{room.nama}</h1>
            <span className={`text-xs font-semibold px-2 py-1 rounded ${tersedia ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {tersedia ? 'Tersedia' : 'Sedang digunakan'}
            </span>
          </div>

          <p className="text-gray-500 mt-1">
            {room.gedung} • Lantai {room.lantai} • Kapasitas {room.kapasitas} orang
          </p>

          <p className="mt-4 text-gray-700">{room.deskripsi}</p>

          <h2 className="font-semibold mt-5 mb-2">Fasilitas</h2>
          <div className="flex flex-wrap gap-2">
            {room.fasilitas.map((f) => (
              <span key={f} className="text-sm bg-gray-100 px-3 py-1 rounded">{f}</span>
            ))}
          </div>

          <h2 className="font-semibold mt-5 mb-2">Jadwal Penggunaan</h2>
          {jadwal.length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada jadwal penggunaan.</p>
          ) : (
            <ul className="text-sm space-y-1">
              {jadwal.map((j) => (
                <li key={j.id}>{j.tanggal} • {j.mulai} - {j.selesai}</li>
              ))}
            </ul>
          )}

          <Link
            to={tujuanBooking}
            className="inline-block mt-6 bg-brand-navy text-white px-5 py-2 rounded hover:opacity-90"
          >
            {user ? 'Booking Sekarang' : 'Login untuk Booking'}
          </Link>
        </div>
      </div>
    </div>
  )
}