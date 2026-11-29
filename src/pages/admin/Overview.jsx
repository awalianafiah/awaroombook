import { Link } from 'react-router-dom'
import Ikon from '../../components/Ikon'
import { getRooms, getBuildings } from '../../utils/rooms'
import { getUsers } from '../../utils/auth'
import { getBookings, statusEfektif } from '../../utils/bookings'

const badge = {
  menunggu: 'bg-yellow-100 text-yellow-800',
  disetujui: 'bg-green-100 text-green-800',
  ditolak: 'bg-red-100 text-red-800',
  dibatalkan: 'bg-gray-200 text-gray-700',
  selesai: 'bg-blue-100 text-blue-800',
}

const warnaBar = {
  menunggu: 'bg-brand-lime',
  disetujui: 'bg-green-500',
  ditolak: 'bg-red-500',
  dibatalkan: 'bg-gray-400',
  selesai: 'bg-brand-sky',
}

const statusList = ['menunggu', 'disetujui', 'ditolak', 'dibatalkan', 'selesai']

export default function Overview() {
  const rooms = getRooms()
  const sesi = JSON.parse(localStorage.getItem('user'))
  const bookings = getBookings()
  const totalUser = getUsers().filter((u) => u.role === 'user').length
  const hitung = (s) => bookings.filter((b) => statusEfektif(b) === s).length
  const menunggu = hitung('menunggu')

  const stats = [
    { label: 'Total Ruangan', nilai: rooms.length, warna: 'bg-brand-navy' },
    { label: 'Total Gedung', nilai: getBuildings().length, warna: 'bg-brand-sky' },
    { label: 'Total Pengguna', nilai: totalUser, warna: 'bg-brand-lime' },
    { label: 'Total Booking', nilai: bookings.length, warna: 'bg-brand-navy' },
    { label: 'Menunggu', nilai: menunggu, warna: 'bg-brand-lime' },
    { label: 'Disetujui', nilai: hitung('disetujui'), warna: 'bg-green-500' },
    { label: 'Ditolak', nilai: hitung('ditolak'), warna: 'bg-red-500' },
  ]

  const maks = Math.max(1, ...statusList.map(hitung))

  const aktivitas = [...bookings]
    .sort((a, b) => b.dibuat.localeCompare(a.dibuat))
    .slice(0, 6)

  return (
    <div className="space-y-6">
      {/* Banner sambutan */}
      <section
        className="relative overflow-hidden rounded-3xl text-white p-8 md:p-10 flex items-center justify-between gap-4"
        style={{ background: 'linear-gradient(120deg, #1e3f55 0%, #2d5f80 100%)' }}
      >
        <div className="absolute -right-10 -top-16 w-64 h-64 rounded-full bg-brand-sky/20" />
        <div className="absolute right-40 -bottom-24 w-52 h-52 rounded-full border-[16px] border-brand-sky/15" />

        <div className="relative">
          <h1 className="text-2xl md:text-3xl font-bold">Selamat datang, {sesi.nama}!</h1>
          <p className="mt-2 text-sm md:text-base text-blue-100">
            Dashboard Admin AwaRoomBook. Kelola ruangan, jadwal, dan pemesanan dari sini.
          </p>
        </div>

        <div className="relative hidden sm:flex w-20 h-20 shrink-0 rounded-full bg-white/10 border border-white/20 items-center justify-center text-brand-lime">
          <Ikon nama="settings" className="w-10 h-10" />
        </div>
      </section>

      {/* Strip pengajuan yang perlu ditindak */}
      <section className="rounded-2xl border border-brand-lime bg-brand-lime/40 p-5 flex flex-wrap items-center gap-4">
        <span className="w-12 h-12 rounded-xl bg-brand-sky text-brand-navy flex items-center justify-center shrink-0">
          <Ikon nama="clipboard" className="w-6 h-6" />
        </span>
        <div className="flex-1 min-w-48">
          <h2 className="font-bold text-brand-navy">Pengajuan Booking</h2>
          <p className="text-sm text-gray-700">
            {menunggu > 0
              ? `Ada ${menunggu} pengajuan booking yang menunggu keputusanmu.`
              : 'Tidak ada pengajuan yang menunggu. Semua sudah ditangani.'}
          </p>
        </div>
        <Link
          to="/admin/booking"
          className="bg-brand-navy text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90"
        >
          {menunggu > 0 ? 'Tinjau Pengajuan' : 'Buka Manajemen Booking'}
        </Link>
      </section>

      {/* Statistik */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-brand-ice p-5 pl-6 text-center"
          >
            <span className={`absolute left-0 top-0 bottom-0 w-1.5 ${s.warna}`} />
            <p className="text-3xl font-bold text-brand-navy">{s.nilai}</p>
            <p className="text-sm text-gray-600">{s.label}</p>
          </div>
        ))}
      </section>

      {/* Grafik dan aktivitas */}
      <div className="grid md:grid-cols-2 gap-6">
        <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6">
          <h2 className="font-bold text-brand-navy mb-6">Statistik Pemesanan</h2>
          <div className="flex items-end justify-around h-44">
            {statusList.map((s) => (
              <div key={s} className="flex flex-col items-center w-14">
                <span className="text-xs font-semibold text-brand-navy mb-1">{hitung(s)}</span>
                <div
                  className={`w-9 rounded-t-lg ${warnaBar[s]}`}
                  style={{ height: `${(hitung(s) / maks) * 110}px`, minHeight: '6px' }}
                />
                <span className="text-[11px] text-gray-600 mt-2 capitalize">{s}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6">
          <h2 className="font-bold text-brand-navy mb-4">Aktivitas Terbaru</h2>
          {aktivitas.length === 0 ? (
            <p className="text-sm text-gray-600">Belum ada aktivitas booking.</p>
          ) : (
            <ul className="space-y-3">
              {aktivitas.map((b) => {
                const room = rooms.find((r) => r.id === b.roomId)
                const status = statusEfektif(b)
                return (
                  <li key={b.id} className="flex justify-between items-start gap-2 text-sm">
                    <span className="text-gray-800">
                      {b.nama} • {room ? room.nama : 'Ruangan'} • {b.tanggal}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs capitalize shrink-0 ${badge[status]}`}>
                      {status}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}