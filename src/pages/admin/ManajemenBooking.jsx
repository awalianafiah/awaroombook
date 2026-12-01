import { useState } from 'react'
import Ikon from '../../components/Ikon'
import Avatar from '../../components/Avatar'
import HeaderHalaman from '../../components/HeaderHalaman'
import KartuStat from '../../components/KartuStat'
import Lencana from '../../components/Lencana'
import KeadaanKosong from '../../components/KeadaanKosong'
import { getRooms } from '../../utils/rooms'
import { getBookings, putuskanBooking, statusEfektif } from '../../utils/bookings'

const tabs = ['menunggu', 'disetujui', 'ditolak', 'dibatalkan', 'selesai', 'semua']

// Garis warna di sisi kiri kartu, mengikuti status booking
const garis = {
  menunggu: 'bg-brand-lime',
  disetujui: 'bg-green-500',
  ditolak: 'bg-red-500',
  dibatalkan: 'bg-gray-400',
  selesai: 'bg-brand-sky',
}

export default function ManajemenBooking() {
  const rooms = getRooms()
  const [daftar, setDaftar] = useState(getBookings())
  const [tab, setTab] = useState('menunggu')
  const [tolakId, setTolakId] = useState(null)
  const [alasan, setAlasan] = useState('')
  const [pesan, setPesan] = useState({ teks: '', error: false })

  const muat = () => setDaftar(getBookings())

  const jumlah = (t) =>
    t === 'semua' ? daftar.length : daftar.filter((b) => statusEfektif(b) === t).length

  const tampil = daftar
    .filter((b) => tab === 'semua' || statusEfektif(b) === tab)
    .sort((a, b) => b.dibuat.localeCompare(a.dibuat))

  const setujui = (b) => {
    const hasil = putuskanBooking(b.id, true)
    setPesan({
      teks: hasil.ok ? 'Booking disetujui. Pengguna sudah dinotifikasi.' : hasil.pesan,
      error: !hasil.ok,
    })
    muat()
  }

  const tolak = (b) => {
    const hasil = putuskanBooking(b.id, false, alasan)
    if (hasil.ok) {
      setTolakId(null)
      setAlasan('')
    }
    setPesan({
      teks: hasil.ok ? 'Booking ditolak. Pengguna sudah dinotifikasi.' : hasil.pesan,
      error: !hasil.ok,
    })
    muat()
  }

  const menunggu = jumlah('menunggu')

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Manajemen Booking"
        deskripsi="Tinjau pengajuan, setujui atau tolak, dan pantau seluruh riwayat booking."
        ikon="clipboard"
      />

      {/* Strip pengajuan yang perlu ditindak */}
      {menunggu > 0 && (
        <section className="rounded-2xl border border-brand-lime bg-brand-lime/30 p-5 flex flex-wrap items-center gap-4">
          <span className="w-12 h-12 rounded-xl bg-brand-sky text-white flex items-center justify-center shrink-0">
            <Ikon nama="clock" className="w-6 h-6" />
          </span>
          <div className="flex-1 min-w-48">
            <h2 className="font-bold text-brand-navy">Menunggu keputusanmu</h2>
            <p className="text-sm text-gray-700">
              Ada {menunggu} pengajuan booking yang belum diputuskan.
            </p>
          </div>
          {tab !== 'menunggu' && (
            <button
              onClick={() => setTab('menunggu')}
              className="bg-brand-navy text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition"
            >
              Tampilkan pengajuan
            </button>
          )}
        </section>
      )}

      {/* Ringkasan */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KartuStat label="Total booking" nilai={jumlah('semua')} warna="bg-brand-navy" ikon="clipboard" />
        <KartuStat label="Menunggu" nilai={menunggu} warna="bg-brand-lime" ikon="clock" />
        <KartuStat label="Disetujui" nilai={jumlah('disetujui')} warna="bg-green-500" ikon="check" />
        <KartuStat label="Ditolak" nilai={jumlah('ditolak')} warna="bg-red-500" ikon="close" />
      </section>

      {/* Filter status */}
      <section className="bg-white rounded-2xl shadow-sm border border-brand-ice p-3 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm capitalize transition ${
              tab === t
                ? 'bg-brand-navy text-white font-semibold shadow-sm'
                : 'text-gray-600 hover:bg-brand-mist'
            }`}
          >
            {t}{' '}
            <span className={tab === t ? 'text-brand-lime' : 'text-gray-400'}>({jumlah(t)})</span>
          </button>
        ))}
      </section>

      {pesan.teks && (
        <p
          className={`flex items-center gap-2 text-sm rounded-2xl px-4 py-3 ${
            pesan.error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-800'
          }`}
        >
          <Ikon nama={pesan.error ? 'info' : 'check'} className="w-4 h-4 shrink-0" />
          {pesan.teks}
        </p>
      )}

      {tampil.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-brand-ice">
          <KeadaanKosong
            ikon="clipboard"
            judul="Tidak ada pengajuan pada kategori ini"
            teks="Pengajuan baru dari pengguna akan muncul di sini."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {tampil.map((b) => {
            const room = rooms.find((r) => r.id === b.roomId)
            const status = statusEfektif(b)

            const detail = [
              { ikon: 'mail', label: 'Email', nilai: b.email },
              { ikon: 'clipboard', label: 'Keperluan', nilai: b.keperluan },
              { ikon: 'clock', label: 'Diajukan', nilai: new Date(b.dibuat).toLocaleString('id-ID') },
              ...(b.diputuskan
                ? [{ ikon: 'check', label: 'Diputuskan', nilai: new Date(b.diputuskan).toLocaleString('id-ID') }]
                : []),
            ]

            return (
              <div
                key={b.id}
                className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-brand-ice p-5 pl-6 hover:shadow-md transition"
              >
                <span className={`absolute left-0 top-0 bottom-0 w-1.5 ${garis[status]}`} />

                {/* Ruangan, waktu, dan status */}
                <div className="flex flex-wrap justify-between items-start gap-3">
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-12 h-12 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center shrink-0">
                      <Ikon nama="door" className="w-6 h-6" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-brand-navy truncate">{room ? room.nama : 'Ruangan'}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Ikon nama="calendar" className="w-4 h-4" />
                          {b.tanggal}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Ikon nama="clock" className="w-4 h-4" />
                          {b.mulai} - {b.selesai}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Ikon nama="users" className="w-4 h-4" />
                          {b.peserta} peserta
                        </span>
                      </div>
                    </div>
                  </div>
                  <Lencana status={status} />
                </div>

                {/* Pemesan */}
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-brand-snow px-4 py-3">
                  <Avatar nama={b.nama} className="w-10 h-10 text-sm ring-2" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand-navy truncate">
                      {b.nama} <span className="font-normal text-gray-600">({b.nim || '-'})</span>
                    </p>
                    <p className="text-xs text-gray-600 truncate">{b.prodi || '-'}</p>
                  </div>
                </div>

                {/* Detail */}
                <div className="mt-3 grid sm:grid-cols-2 gap-3">
                  {detail.map((d) => (
                    <div key={d.label} className="flex items-start gap-3 rounded-xl border border-brand-ice px-4 py-3">
                      <span className="text-brand-navy mt-0.5">
                        <Ikon nama={d.ikon} className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs text-gray-600">{d.label}</p>
                        <p className="text-sm font-semibold text-brand-navy break-words">{d.nilai}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {b.keterangan && (
                  <p className="mt-3 text-sm text-gray-700 bg-brand-snow rounded-xl px-4 py-3">
                    <b className="text-brand-navy">Keterangan:</b> {b.keterangan}
                  </p>
                )}

                {b.alasanTolak && (
                  <p className="mt-3 text-sm bg-red-50 text-red-700 rounded-xl px-4 py-2.5">
                    <b>Alasan penolakan:</b> {b.alasanTolak}
                  </p>
                )}

                {/* Aksi */}
                {b.status === 'menunggu' && (
                  <div className="mt-4 border-t border-brand-ice pt-4">
                    {tolakId === b.id ? (
                      <div>
                        <textarea
                          rows="2"
                          value={alasan}
                          onChange={(e) => setAlasan(e.target.value)}
                          placeholder="Tulis alasan penolakan..."
                          className="w-full rounded-xl border border-brand-sky/40 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky/50"
                        />
                        <div className="flex flex-wrap gap-2 mt-3">
                          <button
                            onClick={() => tolak(b)}
                            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition"
                          >
                            <Ikon nama="close" className="w-4 h-4" />
                            Kirim Penolakan
                          </button>
                          <button
                            onClick={() => { setTolakId(null); setAlasan('') }}
                            className="border border-gray-300 text-gray-700 hover:bg-gray-50 px-5 py-2 rounded-xl text-sm font-semibold transition"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setujui(b)}
                          className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition"
                        >
                          <Ikon nama="check" className="w-4 h-4" />
                          Setujui
                        </button>
                        <button
                          onClick={() => { setTolakId(b.id); setAlasan('') }}
                          className="inline-flex items-center gap-2 border border-red-300 text-red-600 hover:bg-red-50 px-5 py-2 rounded-xl text-sm font-semibold transition"
                        >
                          <Ikon nama="close" className="w-4 h-4" />
                          Tolak
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}