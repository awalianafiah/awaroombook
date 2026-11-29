import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getRooms } from '../../utils/rooms'
import { getUserBookings, batalkanBooking, statusEfektif } from '../../utils/bookings'
import ModalKonfirmasi from '../../components/ModalKonfirmasi'

const tabs = ['semua', 'menunggu', 'disetujui', 'ditolak', 'dibatalkan', 'selesai']

const badge = {
  menunggu: 'bg-yellow-100 text-yellow-700',
  disetujui: 'bg-green-100 text-green-700',
  ditolak: 'bg-red-100 text-red-700',
  dibatalkan: 'bg-gray-200 text-gray-600',
  selesai: 'bg-blue-100 text-blue-700',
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
    <div>
      <h1 className="text-2xl font-bold text-brand-navy mb-4">Booking Saya</h1>

      <div className="flex flex-wrap gap-2 mb-5">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded text-sm capitalize ${
              tab === t ? 'bg-brand-navy text-white' : 'bg-white text-gray-600 shadow-sm'
            }`}
          >
            {t} ({jumlah(t)})
          </button>
        ))}
      </div>

      {pesan && <p className="text-sm text-brand-navy bg-brand-sky/20 rounded px-3 py-2 mb-4">{pesan}</p>}

      {tampil.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
          <p className="mb-3">Belum ada booking pada kategori ini.</p>
          <Link to="/user/cari" className="text-brand-navy font-semibold underline">
            Cari ruangan
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {tampil.map((b) => {
            const room = rooms.find((r) => r.id === b.roomId)
            const status = statusEfektif(b)
            const terbuka = buka === b.id

            return (
              <div key={b.id} className="bg-white rounded-xl shadow p-4">
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <p className="font-semibold">{room ? room.nama : 'Ruangan'}</p>
                    <p className="text-sm text-gray-500">
                      {b.tanggal} • {b.mulai} - {b.selesai}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-semibold capitalize ${badge[status]}`}>
                    {status}
                  </span>
                </div>

                {status === 'ditolak' && b.alasanTolak && (
                  <p className="text-sm text-red-600 mt-2">Alasan penolakan: {b.alasanTolak}</p>
                )}

                {terbuka && (
                  <div className="text-sm text-gray-600 mt-3 space-y-1 border-t pt-3">
                    <p>Gedung: {room ? `${room.gedung}, lantai ${room.lantai}` : '-'}</p>
                    <p>Jumlah peserta: {b.peserta} orang</p>
                    <p>Keperluan: {b.keperluan}</p>
                    {b.keterangan && <p>Keterangan: {b.keterangan}</p>}
                    <p>Diajukan: {new Date(b.dibuat).toLocaleString('id-ID')}</p>
                  </div>
                )}

                <div className="flex gap-3 mt-3 text-sm">
                  <button onClick={() => setBuka(terbuka ? null : b.id)} className="text-brand-navy font-semibold hover:underline">
                    {terbuka ? 'Sembunyikan detail' : 'Lihat detail'}
                  </button>
                  {bisaBatal(b) && (
                    <button onClick={() => setKonfirmasi(b)} className="text-red-600 font-semibold hover:underline">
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