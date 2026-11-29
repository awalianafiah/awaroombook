import { useState } from 'react'
import { getRooms } from '../utils/rooms'
import { getRoomSchedule } from '../utils/bookings'

export default function JadwalHarian() {
  const rooms = getRooms()
  const hariIni = new Date().toLocaleDateString('en-CA')
  const [tanggal, setTanggal] = useState(hariIni)

  const baris = rooms.map((room) => ({
    room,
    slot: getRoomSchedule(room.id)
      .filter((s) => s.tanggal === tanggal)
      .sort((a, b) => a.mulai.localeCompare(b.mulai)),
  }))

  const warna = (s) => {
    if (s.jenis === 'ditutup') return 'bg-red-100 text-red-800'
    if (s.jenis === 'kegiatan') return 'bg-brand-sky/30 text-brand-navy'
    return 'bg-brand-lime text-brand-navy'
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-brand-ice">
      <div className="px-5 py-4 border-b border-brand-ice flex flex-wrap items-center gap-3">
        <label className="text-sm font-semibold text-brand-navy">Pilih tanggal</label>
        <input
          type="date"
          value={tanggal}
          onChange={(e) => setTanggal(e.target.value)}
          className="border border-brand-sky/50 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
        />
        {tanggal === hariIni && (
          <span className="bg-brand-lime text-brand-navy text-xs font-semibold px-3 py-1 rounded-full">
            Hari ini
          </span>
        )}
      </div>

      {rooms.length === 0 ? (
        <p className="p-6 text-center text-gray-600">Belum ada ruangan.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {baris.map(({ room, slot }) => (
            <div
              key={room.id}
              className="px-5 py-4 flex flex-wrap justify-between gap-2 hover:bg-brand-mist/60 transition-colors"
            >
              <div>
                <p className="font-semibold text-brand-navy">{room.nama}</p>
                <p className="text-xs text-gray-600">
                  {room.gedung} • Lantai {room.lantai}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                {slot.length === 0 ? (
                  <span className="text-xs bg-brand-mist text-brand-navy px-3 py-1 rounded-full">
                    Kosong seharian
                  </span>
                ) : (
                  slot.map((s) => (
                    <span key={s.id} className={`text-xs px-3 py-1 rounded-full ${warna(s)}`}>
                      {s.mulai}-{s.selesai} • {s.judul || 'Dipesan'}
                    </span>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="px-5 py-3 bg-brand-mist/60 flex flex-wrap gap-2 text-xs">
        <span className="bg-brand-mist text-brand-navy px-3 py-1 rounded-full border border-brand-ice">Kosong</span>
        <span className="bg-brand-lime text-brand-navy px-3 py-1 rounded-full">Dipesan</span>
        <span className="bg-brand-sky/30 text-brand-navy px-3 py-1 rounded-full">Kegiatan kampus</span>
        <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full">Ruangan ditutup</span>
      </div>
    </div>
  )
}