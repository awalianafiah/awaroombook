import { Link, useParams } from 'react-router-dom'
import Ikon from '../../components/Ikon'
import Lencana from '../../components/Lencana'
import KeadaanKosong from '../../components/KeadaanKosong'
import { getRooms } from '../../utils/rooms'
import { getRoomSchedule } from '../../utils/bookings'

export default function DetailRuangan() {
  const rooms = getRooms()
  const { id } = useParams()
  const room = rooms.find((r) => r.id === Number(id))
  const user = JSON.parse(localStorage.getItem('user'))
  const kembali = user ? '/user/cari' : '/'

  if (!room) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm border border-brand-ice">
        <KeadaanKosong
          ikon="door"
          judul="Ruangan tidak ditemukan"
          teks="Ruangan ini mungkin sudah dihapus atau alamatnya salah."
        >
          <Link
            to={kembali}
            className="inline-flex items-center gap-2 bg-brand-navy text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition"
          >
            <Ikon nama="arrowleft" className="w-4 h-4" />
            Kembali
          </Link>
        </KeadaanKosong>
      </div>
    )
  }

  const jadwal = getRoomSchedule(room.id)
  const tersedia = room.status === 'tersedia'
  const tujuanBooking = user ? `/user/booking/${room.id}` : '/login'

  const info = [
    { ikon: 'building', label: 'Gedung', nilai: room.gedung },
    { ikon: 'pin', label: 'Lantai', nilai: `Lantai ${room.lantai}` },
    { ikon: 'users', label: 'Kapasitas', nilai: `${room.kapasitas} orang` },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        to={kembali}
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy hover:underline"
      >
        <Ikon nama="arrowleft" className="w-4 h-4" />
        Kembali
      </Link>

      {/* Banner ruangan */}
      <section
        className="relative overflow-hidden rounded-3xl bg-brand-navy text-white p-6 md:p-8"
        style={{ backgroundImage: 'var(--grad-banner)' }}
      >
        <div className="absolute -right-10 -top-16 w-64 h-64 rounded-full bg-white/10" />
        <div className="absolute right-40 -bottom-24 w-52 h-52 rounded-full border-[16px] border-white/10" />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-5 min-w-0">
            <span className="w-20 h-20 shrink-0 rounded-2xl bg-brand-lime text-brand-navy flex items-center justify-center text-xl font-bold shadow-lg">
              {room.kode}
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl md:text-3xl font-bold">{room.nama}</h1>
              <p className="mt-1 text-sm md:text-base text-white/85">
                {room.gedung} • Lantai {room.lantai}
              </p>
            </div>
          </div>
          <Lencana status={tersedia ? 'tersedia' : 'digunakan'}>
            {tersedia ? 'Tersedia' : 'Sedang digunakan'}
          </Lencana>
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* Info singkat */}
          <section className="grid sm:grid-cols-3 gap-4">
            {info.map((d) => (
              <div
                key={d.label}
                className="flex items-center gap-4 rounded-2xl border border-brand-ice bg-white shadow-sm px-5 py-4"
              >
                <span className="w-11 h-11 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center shrink-0">
                  <Ikon nama={d.ikon} className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-600">{d.label}</p>
                  <p className="font-semibold text-brand-navy truncate">{d.nilai}</p>
                </div>
              </div>
            ))}
          </section>

          {/* Deskripsi */}
          {room.deskripsi && (
            <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6 md:p-8">
              <h2 className="font-bold text-brand-navy mb-3">Tentang Ruangan</h2>
              <p className="text-gray-700 leading-relaxed">{room.deskripsi}</p>
            </section>
          )}

          {/* Fasilitas */}
          <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6 md:p-8">
            <h2 className="font-bold text-brand-navy mb-4">Fasilitas</h2>
            {room.fasilitas.length === 0 ? (
              <p className="text-sm text-gray-600">Belum ada data fasilitas.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {room.fasilitas.map((f) => (
                  <span
                    key={f}
                    className="inline-flex items-center gap-2 text-sm bg-brand-mist text-brand-navy font-medium px-3.5 py-1.5 rounded-full"
                  >
                    <Ikon nama="check" className="w-3.5 h-3.5" />
                    {f}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Jadwal */}
          <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6 md:p-8">
            <h2 className="font-bold text-brand-navy mb-4">Jadwal Penggunaan</h2>
            {jadwal.length === 0 ? (
              <p className="text-sm text-gray-600 bg-brand-snow rounded-xl px-4 py-3">
                Belum ada jadwal penggunaan. Ruangan ini kosong sepanjang waktu.
              </p>
            ) : (
              <ul className="space-y-2">
                {jadwal.map((j) => (
                  <li
                    key={j.id}
                    className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-xl border border-brand-ice px-4 py-3 text-sm"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold text-brand-navy">
                      <Ikon nama="calendar" className="w-4 h-4" />
                      {j.tanggal}
                    </span>
                    <span className="inline-flex items-center gap-2 text-gray-700">
                      <Ikon nama="clock" className="w-4 h-4" />
                      {j.mulai} - {j.selesai}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Kartu ajakan booking */}
        <aside className="lg:sticky lg:top-24 rounded-3xl border border-brand-lime bg-brand-lime/30 p-6">
          <span className="w-12 h-12 rounded-xl bg-brand-navy text-brand-lime flex items-center justify-center mb-4">
            <Ikon nama="calendar" className="w-6 h-6" />
          </span>
          <h2 className="font-bold text-brand-navy text-lg">
            {tersedia ? 'Siap dipakai?' : 'Sedang digunakan'}
          </h2>
          <p className="text-sm text-gray-700 mt-1 mb-5">
            {user
              ? 'Pilih tanggal dan jam yang kosong, lalu ajukan booking untuk ruangan ini.'
              : 'Masuk dulu ke akunmu untuk mengajukan booking ruangan ini.'}
          </p>
          <Link
            to={tujuanBooking}
            className="flex items-center justify-center gap-2 w-full bg-brand-navy text-white font-semibold px-5 py-3 rounded-xl hover:opacity-90 transition"
          >
            {user ? 'Booking Sekarang' : 'Login untuk Booking'}
          </Link>
        </aside>
      </div>
    </div>
  )
}