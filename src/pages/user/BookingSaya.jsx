import { useState } from 'react'
import { Link } from 'react-router-dom'
import Ikon from '../../components/Ikon'
import HeaderHalaman from '../../components/HeaderHalaman'
import KartuStat from '../../components/KartuStat'
import Lencana from '../../components/Lencana'
import KeadaanKosong from '../../components/KeadaanKosong'
import ModalKonfirmasi from '../../components/ModalKonfirmasi'
import { getRooms } from '../../utils/rooms'
import { getUserBookings, batalkanBooking, statusEfektif } from '../../utils/bookings'

const tabs = ['semua', 'menunggu', 'disetujui', 'ditolak', 'dibatalkan', 'selesai']

// Garis warna di sisi kiri kartu, mengikuti status booking
const garis = {
  menunggu: 'bg-brand-lime',
  disetujui: 'bg-green-500',
  ditolak: 'bg-red-500',
  dibatalkan: 'bg-gray-400',
  selesai: 'bg-brand-sky',
}

export default function BookingSaya() {
  const rooms = getRooms()
  const user = JSON.parse(localStorage.getItem('user'))
  const [daftar, setDaftar] = useState(getUserBookings(user.email))
  const [tab, setTab] = useState('semua')
  const [buka, setBuka] = useState(null)
  const [pesan, setPesan] = useState('')
  const [konfirmasi, setKonfirmasi] = useState(null)

  const jumlah = (t) =>
    t === 'semua' ? daftar.length : daftar.filter((b) => statusEfektif(b) === t).length

  const tampil = daftar
    .filter((b) => tab === 'semua' || statusEfektif(b) === tab)
    .sort((a, b) => b.dibuat.localeCompare(a.dibuat))

  const batalkan = () => {
    const hasil = batalkanBooking(konfirmasi.id)
    setPesan(hasil.ok ? 'Booking berhasil dibatalkan.' : hasil.pesan)
    setDaftar(getUserBookings(user.email))
    setKonfirmasi(null)
  }

  const bisaBatal = (b) => {
    const s = statusEfektif(b)
    const belumMulai = new Date(`${b.tanggal}T${b.mulai}`) > new Date()
    return s === 'menunggu' || (s === 'disetujui' && belumMulai)
  }

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Booking Saya"
        deskripsi="Pantau status pengajuan dan riwayat pemesanan ruanganmu."
        ikon="clipboard"
      >
        <Link
          to="/user/cari"
          className="inline-flex items-center gap-2 bg-brand-lime text-brand-navy text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition"
        >
          <Ikon nama="plus" className="w-4 h-4" />
          Booking Baru
        </Link>
      </HeaderHalaman>

      {/* Ringkasan */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KartuStat label="Total Booking" nilai={jumlah('semua')} warna="bg-brand-navy" ikon="clipboard" />
        <KartuStat label="Menunggu" nilai={jumlah('menunggu')} warna="bg-brand-lime" ikon="clock" />
        <KartuStat label="Disetujui" nilai={jumlah('disetujui')} warna="bg-green-500" ikon="check" />
        <KartuStat label="Selesai" nilai={jumlah('selesai')} warna="bg-brand-sky" ikon="calendar" />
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

      {pesan && (
        <p className="flex items-center gap-2 text-sm text-brand-navy bg-brand-sky/15 rounded-2xl px-4 py-3">
          <Ikon nama="info" className="w-4 h-4 shrink-0" />
          {pesan}
        </p>
      )}

      {tampil.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-brand-ice">
          <KeadaanKosong
            ikon="clipboard"
            judul="Belum ada booking pada kategori ini"
            teks="Cari ruangan yang kamu butuhkan, lalu ajukan booking pertamamu."
          >
            <Link
              to="/user/cari"
              className="inline-flex items-center gap-2 bg-brand-navy text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition"
            >
              <Ikon nama="search" className="w-4 h-4" />
              Cari Ruangan
            </Link>
          </KeadaanKosong>
        </div>
      ) : (
        <div className="space-y-4">
          {tampil.map((b) => {
            const room = rooms.find((r) => r.id === b.roomId)
            const status = statusEfektif(b)
            const terbuka = buka === b.id

            const detail = [
              { ikon: 'pin', label: 'Lokasi', nilai: room ? `${room.gedung}, lantai ${room.lantai}` : '-' },
              { ikon: 'users', label: 'Jumlah peserta', nilai: `${b.peserta} orang` },
              { ikon: 'clipboard', label: 'Keperluan', nilai: b.keperluan },
              { ikon: 'clock', label: 'Diajukan', nilai: new Date(b.dibuat).toLocaleString('id-ID') },
            ]

            return (
              <div
                key={b.id}
                className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-brand-ice p-5 pl-6 hover:shadow-md transition"
              >
                <span className={`absolute left-0 top-0 bottom-0 w-1.5 ${garis[status]}`} />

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
                      </div>
                    </div>
                  </div>
                  <Lencana status={status} />
                </div>

                {status === 'ditolak' && b.alasanTolak && (
                  <p className="mt-4 text-sm bg-red-50 text-red-700 rounded-xl px-4 py-2.5">
                    <b>Alasan penolakan:</b> {b.alasanTolak}
                  </p>
                )}

                {terbuka && (
                  <div className="mt-4 border-t border-brand-ice pt-4">
                    <div className="grid sm:grid-cols-2 gap-3">
                      {detail.map((d) => (
                        <div key={d.label} className="flex items-start gap-3 rounded-xl bg-brand-snow px-4 py-3">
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
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mt-4">
                  <button
                    onClick={() => setBuka(terbuka ? null : b.id)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy bg-brand-mist hover:bg-brand-ice px-4 py-2 rounded-xl transition"
                  >
                    <Ikon nama={terbuka ? 'close' : 'info'} className="w-4 h-4" />
                    {terbuka ? 'Sembunyikan detail' : 'Lihat detail'}
                  </button>
                  {bisaBatal(b) && (
                    <button
                      onClick={() => setKonfirmasi(b)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 px-4 py-2 rounded-xl transition"
                    >
                      <Ikon nama="trash" className="w-4 h-4" />
                      Batalkan
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ModalKonfirmasi
        buka={konfirmasi !== null}
        judul="Batalkan booking?"
        pesan="Booking ini akan dibatalkan dan tidak bisa dikembalikan."
        labelOk="Ya, batalkan"
        bahaya
        onOk={batalkan}
        onBatal={() => setKonfirmasi(null)}
      />
    </div>
  )
}