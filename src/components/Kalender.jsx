import { useState } from 'react'
import { getRooms } from '../utils/rooms'
import { getBookings, getJadwal } from '../utils/bookings'
import { fmt, tambahHari, awalMinggu, namaHari, namaBulan } from '../utils/tanggal'

const gaya = {
  booking: 'bg-yellow-100 text-yellow-800',
  saya: 'bg-green-100 text-green-800',
  kegiatan: 'bg-blue-100 text-blue-700',
  ditutup: 'bg-red-100 text-red-700',
}

function kumpulkanEvent(admin, emailSaya) {
  const booking = getBookings()
    .filter((b) => b.status === 'disetujui')
    .map((b) => {
      const milikSaya = b.email === emailSaya
      return {
        id: 'b' + b.id,
        roomId: b.roomId,
        tanggal: b.tanggal,
        mulai: b.mulai,
        selesai: b.selesai,
        tipe: milikSaya && !admin ? 'saya' : 'booking',
        label: admin ? b.nama : milikSaya ? 'Booking saya' : 'Dipesan',
      }
    })

  const jadwal = getJadwal().map((j) => ({
    id: 'j' + j.id,
    roomId: j.roomId,
    tanggal: j.tanggal,
    mulai: j.mulai,
    selesai: j.selesai,
    tipe: j.jenis,
    label: j.judul,
  }))

  return [...booking, ...jadwal]
}

export default function Kalender({ admin = false }) {
  const rooms = getRooms()
  const user = JSON.parse(localStorage.getItem('user'))

  const [tampilan, setTampilan] = useState('bulan')
  const [tanggal, setTanggal] = useState(new Date())
  const [filter, setFilter] = useState('')

  const semua = kumpulkanEvent(admin, user.email).filter(
    (e) => !filter || e.roomId === Number(filter)
  )

  const eventPada = (d) =>
    semua
      .filter((e) => e.tanggal === fmt(d))
      .sort((a, b) => a.mulai.localeCompare(b.mulai))

  const kode = (id) => {
    const r = rooms.find((x) => x.id === id)
    return r ? r.kode : '?'
  }

  const hariIni = fmt(new Date())

  const geser = (n) => {
    if (tampilan === 'bulan') {
      setTanggal(new Date(tanggal.getFullYear(), tanggal.getMonth() + n, 1))
    } else {
      setTanggal(tambahHari(tanggal, tampilan === 'minggu' ? 7 * n : n))
    }
  }

  const mingguAwal = awalMinggu(tanggal)
  const hariMinggu = Array.from({ length: 7 }, (_, i) => tambahHari(mingguAwal, i))

  let judul = ''
  if (tampilan === 'bulan') {
    judul = `${namaBulan[tanggal.getMonth()]} ${tanggal.getFullYear()}`
  } else if (tampilan === 'minggu') {
    judul = `${hariMinggu[0].toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - ${hariMinggu[6].toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`
  } else {
    judul = tanggal.toLocaleDateString('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    })
  }

  const bukaHari = (d) => {
    setTanggal(d)
    setTampilan('hari')
  }

  const Chip = ({ e }) => (
    <div className={`text-xs rounded px-1.5 py-0.5 mb-1 ${gaya[e.tipe]}`}>
      {e.mulai}-{e.selesai} {kode(e.roomId)} • {e.label}
    </div>
  )

  /* ---------- tampilan bulan ---------- */
  const tampilBulan = () => {
    const awal = awalMinggu(new Date(tanggal.getFullYear(), tanggal.getMonth(), 1))
    const sel = Array.from({ length: 42 }, (_, i) => tambahHari(awal, i))

    return (
      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-7 text-xs text-gray-500 text-center mb-1">
            {namaHari.map((h) => <div key={h}>{h}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-px bg-gray-200 border">
            {sel.map((d) => {
              const list = eventPada(d)
              const diBulanIni = d.getMonth() === tanggal.getMonth()
              return (
                <button
                  key={fmt(d)}
                  onClick={() => bukaHari(d)}
                  className={`min-h-24 p-1.5 text-left align-top ${
                    diBulanIni ? 'bg-white' : 'bg-gray-50 text-gray-400'
                  } ${fmt(d) === hariIni ? 'ring-2 ring-inset ring-brand-navy' : ''}`}
                >
                  <span className="text-xs font-semibold">{d.getDate()}</span>
                  <div className="mt-1">
                    {list.slice(0, 2).map((e) => <Chip key={e.id} e={e} />)}
                    {list.length > 2 && (
                      <span className="text-[10px] text-gray-500">+{list.length - 2} lagi</span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  /* ---------- tampilan minggu ---------- */
  const tampilMinggu = () => (
    <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
      {hariMinggu.map((d, i) => {
        const list = eventPada(d)
        return (
          <div
            key={fmt(d)}
            className={`bg-white rounded-lg shadow-sm p-2 min-h-28 ${
              fmt(d) === hariIni ? 'ring-2 ring-brand-navy' : ''
            }`}
          >
            <button onClick={() => bukaHari(d)} className="text-xs font-semibold text-brand-navy hover:underline mb-2">
              {namaHari[i]}, {d.getDate()}
            </button>
            {list.length === 0 ? (
              <p className="text-xs text-green-700">Kosong</p>
            ) : (
              list.map((e) => <Chip key={e.id} e={e} />)
            )}
          </div>
        )
      })}
    </div>
  )

  /* ---------- tampilan hari ---------- */
  const tampilHari = () => {
    const ruangTampil = rooms.filter((r) => !filter || r.id === Number(filter))
    const list = eventPada(tanggal)

    return (
      <div className="bg-white rounded-xl shadow divide-y">
        {ruangTampil.length === 0 ? (
          <p className="p-6 text-center text-gray-500">Belum ada ruangan.</p>
        ) : (
          ruangTampil.map((r) => {
            const slot = list.filter((e) => e.roomId === r.id)
            return (
              <div key={r.id} className="p-4 flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-semibold">{r.kode} - {r.nama}</p>
                  <p className="text-xs text-gray-500">{r.gedung} • Lantai {r.lantai}</p>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  {slot.length === 0 ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      Tersedia seharian
                    </span>
                  ) : (
                    slot.map((e) => (
                      <span key={e.id} className={`text-xs px-2 py-1 rounded ${gaya[e.tipe]}`}>
                        {e.mulai}-{e.selesai} • {e.label}
                      </span>
                    ))
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    )
  }

  const tombolTampilan = (nilai, label) => (
    <button
      onClick={() => setTampilan(nilai)}
      className={`px-3 py-1.5 rounded text-sm ${
        tampilan === nilai ? 'bg-brand-navy text-white' : 'bg-white text-gray-600 shadow-sm'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Kalender Jadwal</h1>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex gap-2">
          {tombolTampilan('hari', 'Harian')}
          {tombolTampilan('minggu', 'Mingguan')}
          {tombolTampilan('bulan', 'Bulanan')}
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded px-3 py-1.5 text-sm bg-white"
        >
          <option value="">Semua ruangan</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>{r.kode} - {r.nama}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button onClick={() => geser(-1)} className="bg-white shadow-sm rounded px-3 py-1.5 text-sm">←</button>
        <button onClick={() => setTanggal(new Date())} className="bg-white shadow-sm rounded px-3 py-1.5 text-sm">
          Hari ini
        </button>
        <button onClick={() => geser(1)} className="bg-white shadow-sm rounded px-3 py-1.5 text-sm">→</button>
        <h2 className="font-semibold text-brand-navy ml-2">{judul}</h2>
      </div>

      {tampilan === 'bulan' && tampilBulan()}
      {tampilan === 'minggu' && tampilMinggu()}
      {tampilan === 'hari' && tampilHari()}

      <div className="flex flex-wrap gap-3 text-xs mt-5">
        <span className="bg-green-100 text-green-700 px-2 py-1 rounded">Tersedia</span>
        <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
          {admin ? 'Booking disetujui' : 'Dipesan orang lain'}
        </span>
        {!admin && <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Booking saya</span>}
        <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">Kegiatan kampus</span>
        <span className="bg-red-100 text-red-700 px-2 py-1 rounded">Ruangan ditutup</span>
      </div>
    </div>
  )
}