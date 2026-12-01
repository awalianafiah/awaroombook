import { useState } from 'react'
import Ikon from './Ikon'
import HeaderHalaman from './HeaderHalaman'
import KartuStat from './KartuStat'
import { getRooms } from '../utils/rooms'
import { getBookings, getJadwal } from '../utils/bookings'
import { fmt, tambahHari, awalMinggu, namaHari, namaBulan } from '../utils/tanggal'

const gaya = {
  booking: 'bg-yellow-100 text-yellow-800',
  saya: 'bg-green-100 text-green-800',
  kegiatan: 'bg-blue-100 text-blue-700',
  ditutup: 'bg-red-100 text-red-700',
}

// Titik warna kecil untuk legenda
const titik = {
  tersedia: 'bg-green-500',
  booking: 'bg-yellow-400',
  saya: 'bg-green-600',
  kegiatan: 'bg-blue-500',
  ditutup: 'bg-red-500',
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

// Satu kegiatan kecil di dalam sel kalender
function Chip({ e, kode }) {
  return (
    <div className={`text-[11px] leading-tight rounded-md px-1.5 py-1 mb-1 truncate ${gaya[e.tipe]}`}>
      {e.mulai}-{e.selesai} {kode(e.roomId)} • {e.label}
    </div>
  )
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

  // Ringkasan kegiatan pada bulan yang sedang dilihat
  const awalanBulan = fmt(tanggal).slice(0, 7)
  const bulanIni = semua.filter((e) => e.tanggal.startsWith(awalanBulan))
  const hitung = (tipe) => bulanIni.filter((e) => e.tipe === tipe).length

  /* ---------- tampilan bulan ---------- */
  const tampilBulan = () => {
    const awal = awalMinggu(new Date(tanggal.getFullYear(), tanggal.getMonth(), 1))
    const sel = Array.from({ length: 42 }, (_, i) => tambahHari(awal, i))

    return (
      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-7 text-xs font-semibold text-brand-navy text-center mb-2">
            {namaHari.map((h) => (
              <div key={h} className="py-1">{h}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px bg-brand-ice rounded-2xl overflow-hidden border border-brand-ice">
            {sel.map((d) => {
              const list = eventPada(d)
              const diBulanIni = d.getMonth() === tanggal.getMonth()
              const hariIniSel = fmt(d) === hariIni
              return (
                <button
                  key={fmt(d)}
                  onClick={() => bukaHari(d)}
                  className={`min-h-24 p-1.5 text-left align-top transition hover:bg-brand-mist ${
                    diBulanIni ? 'bg-white' : 'bg-brand-snow text-gray-400'
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold ${
                      hariIniSel ? 'bg-brand-navy text-white' : ''
                    }`}
                  >
                    {d.getDate()}
                  </span>
                  <div className="mt-1">
                    {list.slice(0, 2).map((e) => (
                      <Chip key={e.id} e={e} kode={kode} />
                    ))}
                    {list.length > 2 && (
                      <span className="text-[10px] font-semibold text-brand-navy">
                        +{list.length - 2} lagi
                      </span>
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
    <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
      {hariMinggu.map((d, i) => {
        const list = eventPada(d)
        const hariIniSel = fmt(d) === hariIni
        return (
          <div
            key={fmt(d)}
            className={`bg-white rounded-2xl shadow-sm border p-3 min-h-28 hover:shadow-md transition ${
              hariIniSel ? 'border-brand-navy ring-2 ring-brand-navy/30' : 'border-brand-ice'
            }`}
          >
            <button
              onClick={() => bukaHari(d)}
              className="flex items-center gap-2 text-xs font-bold text-brand-navy hover:underline mb-3"
            >
              <span
                className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${
                  hariIniSel ? 'bg-brand-navy text-white' : 'bg-brand-mist'
                }`}
              >
                {d.getDate()}
              </span>
              {namaHari[i]}
            </button>
            {list.length === 0 ? (
              <p className="text-xs text-green-700 bg-green-50 rounded-md px-2 py-1">Kosong</p>
            ) : (
              list.map((e) => <Chip key={e.id} e={e} kode={kode} />)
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
      <div className="bg-white rounded-3xl shadow-sm border border-brand-ice divide-y divide-brand-ice overflow-hidden">
        {ruangTampil.length === 0 ? (
          <p className="p-8 text-center text-gray-500">Belum ada ruangan.</p>
        ) : (
          ruangTampil.map((r) => {
            const slot = list.filter((e) => e.roomId === r.id)
            return (
              <div key={r.id} className="p-4 md:p-5 flex flex-wrap items-center justify-between gap-3 hover:bg-brand-snow transition">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-11 h-11 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center shrink-0">
                    <Ikon nama="door" className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-brand-navy truncate">{r.kode} - {r.nama}</p>
                    <p className="text-xs text-gray-600">{r.gedung} • Lantai {r.lantai}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  {slot.length === 0 ? (
                    <span className="text-xs font-medium bg-green-100 text-green-700 px-3 py-1.5 rounded-full">
                      Tersedia seharian
                    </span>
                  ) : (
                    slot.map((e) => (
                      <span key={e.id} className={`text-xs font-medium px-3 py-1.5 rounded-full ${gaya[e.tipe]}`}>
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
      className={`px-4 py-2 rounded-xl text-sm transition ${
        tampilan === nilai
          ? 'bg-brand-navy text-white font-semibold shadow-sm'
          : 'text-gray-600 hover:bg-brand-mist'
      }`}
    >
      {label}
    </button>
  )

  const tombolNav = 'w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-brand-ice shadow-sm text-brand-navy hover:bg-brand-mist transition'

  const legenda = [
    { kunci: 'tersedia', label: 'Tersedia' },
    { kunci: 'booking', label: admin ? 'Booking disetujui' : 'Dipesan orang lain' },
    ...(admin ? [] : [{ kunci: 'saya', label: 'Booking saya' }]),
    { kunci: 'kegiatan', label: 'Kegiatan kampus' },
    { kunci: 'ditutup', label: 'Ruangan ditutup' },
  ]

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Kalender Jadwal"
        deskripsi="Lihat pemakaian ruangan per hari, minggu, atau bulan dalam satu tampilan."
        ikon="calendar"
      />

      {/* Ringkasan bulan yang sedang dilihat */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KartuStat label="Total jadwal bulan ini" nilai={bulanIni.length} warna="bg-brand-navy" ikon="calendar" />
        {admin ? (
          <KartuStat label="Booking disetujui" nilai={hitung('booking')} warna="bg-brand-lime" ikon="clipboard" />
        ) : (
          <KartuStat label="Booking saya" nilai={hitung('saya')} warna="bg-green-500" ikon="check" />
        )}
        <KartuStat label="Kegiatan kampus" nilai={hitung('kegiatan')} warna="bg-brand-sky" ikon="building" />
        <KartuStat label="Ruangan ditutup" nilai={hitung('ditutup')} warna="bg-red-500" ikon="info" />
      </section>

      {/* Kontrol */}
      <section className="bg-white rounded-2xl shadow-sm border border-brand-ice p-3 flex flex-wrap items-center gap-3">
        <div className="flex gap-1">
          {tombolTampilan('hari', 'Harian')}
          {tombolTampilan('minggu', 'Mingguan')}
          {tombolTampilan('bulan', 'Bulanan')}
        </div>

        <div className="relative md:ml-auto">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-navy">
            <Ikon nama="filter" className="w-4 h-4" />
          </span>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-brand-sky/40 rounded-xl pl-9 pr-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky/50"
          >
            <option value="">Semua ruangan</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>{r.kode} - {r.nama}</option>
            ))}
          </select>
        </div>
      </section>

      {/* Navigasi tanggal */}
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => geser(-1)} aria-label="Sebelumnya" className={tombolNav}>
          <Ikon nama="chevronleft" className="w-5 h-5" />
        </button>
        <button
          onClick={() => setTanggal(new Date())}
          className="h-10 px-4 rounded-xl bg-brand-lime text-brand-navy text-sm font-semibold hover:opacity-90 transition"
        >
          Hari ini
        </button>
        <button onClick={() => geser(1)} aria-label="Berikutnya" className={tombolNav}>
          <Ikon nama="chevronright" className="w-5 h-5" />
        </button>
        <h2 className="font-bold text-lg text-brand-navy ml-2">{judul}</h2>
      </div>

      {tampilan === 'bulan' && tampilBulan()}
      {tampilan === 'minggu' && tampilMinggu()}
      {tampilan === 'hari' && tampilHari()}

      {/* Legenda */}
      <section className="bg-white rounded-2xl shadow-sm border border-brand-ice px-5 py-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-700">
        <span className="font-bold text-brand-navy">Keterangan</span>
        {legenda.map((l) => (
          <span key={l.kunci} className="inline-flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${titik[l.kunci]}`} />
            {l.label}
          </span>
        ))}
      </section>
    </div>
  )
}