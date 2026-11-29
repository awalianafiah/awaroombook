import { Link } from 'react-router-dom'
import Ikon from '../../components/Ikon'
import { getRooms } from '../../utils/rooms'
import { getUsers } from '../../utils/auth'
import { getUserBookings, statusEfektif } from '../../utils/bookings'

const badge = {
  menunggu: 'bg-yellow-100 text-yellow-800',
  disetujui: 'bg-green-100 text-green-800',
  ditolak: 'bg-red-100 text-red-800',
  dibatalkan: 'bg-gray-200 text-gray-700',
  selesai: 'bg-blue-100 text-blue-800',
}

export default function Overview() {
  const rooms = getRooms()
  const sesi = JSON.parse(localStorage.getItem('user'))
  const akun = getUsers().find((u) => u.email === sesi.email) || sesi
  const bookings = getUserBookings(sesi.email)
  const hitung = (s) => bookings.filter((b) => statusEfektif(b) === s).length
  const menunggu = hitung('menunggu')

  const stats = [
    { label: 'Total Booking', nilai: bookings.length, warna: 'bg-brand-navy' },
    { label: 'Menunggu', nilai: menunggu, warna: 'bg-brand-lime' },
    { label: 'Disetujui', nilai: hitung('disetujui'), warna: 'bg-green-500' },
    { label: 'Ditolak', nilai: hitung('ditolak'), warna: 'bg-red-500' },
    { label: 'Selesai', nilai: hitung('selesai'), warna: 'bg-brand-sky' },
  ]

  const terbaru = [...bookings]
    .sort((a, b) => (b.dibuat || '').localeCompare(a.dibuat || ''))
    .slice(0, 5)

  const tersedia = rooms.filter((r) => r.status === 'tersedia').slice(0, 3)

  const detail = [
    { label: 'Nama Lengkap', nilai: akun.nama, ikon: 'user' },
    { label: 'Alamat Email', nilai: akun.email, ikon: 'mail' },
    { label: 'Nomor Telepon', nilai: akun.telepon, ikon: 'phone' },
    { label: 'NIM', nilai: akun.nim, ikon: 'idcard' },
    { label: 'Program Studi', nilai: akun.prodi, ikon: 'book' },
    { label: 'Fakultas', nilai: akun.fakultas, ikon: 'building' },
  ]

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
          <h1 className="text-2xl md:text-3xl font-bold">Selamat datang, {akun.nama}!</h1>
          <p className="mt-2 text-sm md:text-base text-blue-100">
            Dashboard Pengguna AwaRoomBook. Selamat memesan ruangan!
          </p>
        </div>

        <div className="relative hidden sm:flex w-20 h-20 shrink-0 rounded-full bg-white/10 border border-white/20 items-center justify-center text-brand-lime">
          <Ikon nama="building" className="w-10 h-10" />
        </div>
      </section>

      {/* Strip info status booking */}
      <section className="rounded-2xl border border-brand-lime bg-brand-lime/40 p-5 flex flex-wrap items-center gap-4">
        <span className="w-12 h-12 rounded-xl bg-brand-sky text-brand-navy flex items-center justify-center shrink-0">
          <Ikon nama="clipboard" className="w-6 h-6" />
        </span>
        <div className="flex-1 min-w-48">
          <h2 className="font-bold text-brand-navy">Status Booking</h2>
          <p className="text-sm text-gray-700">
            {menunggu > 0
              ? `Kamu punya ${menunggu} booking yang sedang menunggu persetujuan admin.`
              : 'Belum ada booking yang menunggu. Cari ruangan dan ajukan booking barumu.'}
          </p>
        </div>
        <Link
          to={menunggu > 0 ? '/user/booking-saya' : '/user/cari'}
          className="bg-brand-navy text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90"
        >
          {menunggu > 0 ? 'Lihat Booking Saya' : 'Cari Ruangan'}
        </Link>
      </section>

      {/* Statistik */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-brand-ice p-4 pl-5 text-center"
          >
            <span className={`absolute left-0 top-0 bottom-0 w-1.5 ${s.warna}`} />
            <p className="text-2xl font-bold text-brand-navy">{s.nilai}</p>
            <p className="text-xs text-gray-600">{s.label}</p>
          </div>
        ))}
      </section>

      {/* Detail akun */}
      <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="text-xl font-bold text-brand-navy">Detail Akun</h2>
          <Link
            to="/user/profil"
            className="flex items-center gap-2 bg-brand-navy text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90"
          >
            <Ikon nama="edit" className="w-4 h-4" />
            Edit Profil
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {detail.map((d) => (
            <div
              key={d.label}
              className="flex items-center gap-4 rounded-2xl border border-brand-ice bg-brand-snow px-5 py-4"
            >
              <span className="text-brand-navy shrink-0">
                <Ikon nama={d.ikon} className="w-7 h-7" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-gray-600">{d.label}</p>
                <p className="font-semibold text-brand-navy truncate">{d.nilai || '-'}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Riwayat dan ruangan tersedia */}
      <div className="grid md:grid-cols-2 gap-6">
        <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6">
          <h2 className="font-bold text-brand-navy mb-4">Riwayat Aktivitas Terbaru</h2>
          {terbaru.length === 0 ? (
            <p className="text-sm text-gray-600">Belum ada aktivitas booking.</p>
          ) : (
            <ul className="space-y-3">
              {terbaru.map((b) => {
                const room = rooms.find((r) => r.id === b.roomId)
                return (
                  <li key={b.id} className="flex justify-between items-center gap-2 text-sm">
                    <span className="text-gray-800">
                      {room ? room.nama : 'Ruangan'} • {b.tanggal}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs capitalize ${badge[statusEfektif(b)]}`}>
                      {statusEfektif(b)}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6">
          <h2 className="font-bold text-brand-navy mb-4">Ruangan Tersedia</h2>
          {tersedia.length === 0 ? (
            <p className="text-sm text-gray-600">Belum ada ruangan tersedia.</p>
          ) : (
            <ul className="space-y-3">
              {tersedia.map((r) => (
                <li key={r.id} className="flex justify-between items-center gap-2 text-sm">
                  <span className="text-gray-800">
                    {r.nama} ({r.kapasitas} orang)
                  </span>
                  <Link to={`/user/ruangan/${r.id}`} className="text-brand-navy font-semibold hover:underline">
                    Lihat
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}