import { useState } from 'react'
import RoomCard from '../../components/RoomCard'
import { getRooms } from '../../utils/rooms'
import { isRoomFree } from '../../utils/bookings'

const awal = { gedung: '', lantai: '', kapasitas: '', fasilitas: '', tanggal: '', mulai: '', selesai: '' }
const input = 'border rounded px-3 py-2 bg-white w-full text-sm'

export default function CariRuangan() {
  const rooms = getRooms()
  const [f, setF] = useState(awal)
  const ubah = (e) => setF({ ...f, [e.target.name]: e.target.value })

  const gedungList = [...new Set(rooms.map((r) => r.gedung))]
  const lantaiList = [...new Set(rooms.map((r) => r.lantai))].sort()
  const fasilitasList = [...new Set(rooms.flatMap((r) => r.fasilitas))]

  const waktuLengkap = f.tanggal && f.mulai && f.selesai
  const waktuSalah = waktuLengkap && f.selesai <= f.mulai

  const hasil = rooms.filter(
    (r) =>
      (!f.gedung || r.gedung === f.gedung) &&
      (!f.lantai || r.lantai === Number(f.lantai)) &&
      (!f.kapasitas || r.kapasitas >= Number(f.kapasitas)) &&
      (!f.fasilitas || r.fasilitas.includes(f.fasilitas)) &&
      (!waktuLengkap || waktuSalah || isRoomFree(r.id, f.tanggal, f.mulai, f.selesai))
  )

  const hariIni = new Date().toISOString().split('T')[0]

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-navy mb-4">Cari Ruangan</h1>

      <div className="bg-white rounded-xl shadow p-5 mb-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select name="gedung" value={f.gedung} onChange={ubah} className={input}>
          <option value="">Semua gedung</option>
          {gedungList.map((g) => <option key={g}>{g}</option>)}
        </select>

        <select name="lantai" value={f.lantai} onChange={ubah} className={input}>
          <option value="">Semua lantai</option>
          {lantaiList.map((l) => <option key={l} value={l}>Lantai {l}</option>)}
        </select>

        <input
          name="kapasitas"
          type="number"
          min="1"
          value={f.kapasitas}
          onChange={ubah}
          placeholder="Kapasitas minimal"
          className={input}
        />

        <select name="fasilitas" value={f.fasilitas} onChange={ubah} className={input}>
          <option value="">Semua fasilitas</option>
          {fasilitasList.map((x) => <option key={x}>{x}</option>)}
        </select>

        <input name="tanggal" type="date" min={hariIni} value={f.tanggal} onChange={ubah} className={input} />
        <input name="mulai" type="time" value={f.mulai} onChange={ubah} className={input} />
        <input name="selesai" type="time" value={f.selesai} onChange={ubah} className={input} />

        <button
          onClick={() => setF(awal)}
          className="border border-brand-navy text-brand-navy rounded px-3 py-2 text-sm font-semibold"
        >
          Reset filter
        </button>
      </div>

      {waktuSalah && (
        <p className="text-red-500 text-sm mb-4">Jam selesai harus lebih besar dari jam mulai.</p>
      )}

      <p className="text-sm text-gray-500 mb-3">{hasil.length} ruangan ditemukan</p>

      {hasil.length === 0 ? (
        <p className="text-center text-gray-500 py-10">
          Tidak ada ruangan yang sesuai dengan kriteria.
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {hasil.map((r) => (
            <RoomCard key={r.id} room={r} to={`/user/ruangan/${r.id}`} />
          ))}
        </div>
      )}
    </div>
  )
}