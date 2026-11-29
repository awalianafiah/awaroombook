import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getRooms } from '../../utils/rooms'
import { getUsers } from '../../utils/auth'
import { buatBooking } from '../../utils/bookings'
import { getPengaturan } from '../../utils/pengaturan'

const input = 'w-full border rounded px-3 py-2 text-sm bg-white'
const readonly = 'w-full border rounded px-3 py-2 text-sm bg-gray-100 text-gray-600'

export default function BookingForm() {
  const rooms = getRooms()
  const peng = getPengaturan()
  const { id } = useParams()
  const room = rooms.find((r) => r.id === Number(id))
  const sesi = JSON.parse(localStorage.getItem('user'))
  const akun = getUsers().find((u) => u.email === sesi.email) || sesi

  const [form, setForm] = useState({
    tanggal: '', mulai: '', selesai: '', peserta: '', keperluan: '', keterangan: '',
  })
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState(false)

  if (!room) return <p className="text-gray-500">Ruangan tidak ditemukan.</p>

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const hariIni = new Date().toLocaleDateString('en-CA')

  const kirim = () => {
    const hasil = buatBooking(room, akun, form)
    if (!hasil.ok) {
      setError(hasil.pesan)
      return
    }
    setError('')
    setSukses(true)
  }

  if (sukses) {
    return (
      <div className="max-w-lg bg-white rounded-xl shadow p-6 text-center">
        <h1 className="text-xl font-bold text-brand-navy mb-2">
          {peng.autoApprove ? 'Booking berhasil!' : 'Booking berhasil diajukan'}
        </h1>
        <p className="text-gray-600 mb-6">
          {peng.autoApprove
            ? 'Ruangan sudah dipesan untuk kamu.'
            : 'Pengajuan kamu sedang menunggu persetujuan admin.'}
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/user/booking-saya" className="bg-brand-navy text-white px-4 py-2 rounded text-sm">
            Lihat Booking Saya
          </Link>
          <Link to="/user/cari" className="border border-brand-navy text-brand-navy px-4 py-2 rounded text-sm">
            Cari Ruangan Lain
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <Link to={`/user/ruangan/${room.id}`} className="text-sm text-brand-navy hover:underline">
        ← Kembali ke detail
      </Link>

      <div className="bg-white rounded-xl shadow p-6 mt-3">
        <h1 className="text-2xl font-bold text-brand-navy mb-1">Booking Ruangan</h1>
        <p className="text-gray-500 mb-5">
          {room.nama} • {room.gedung} • Kapasitas {room.kapasitas} orang
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Nama pemesan</label>
            <input value={akun.nama || ''} readOnly className={readonly} />
          </div>
          <div>
            <label className="block text-sm mb-1">NIM</label>
            <input value={akun.nim || '-'} readOnly className={readonly} />
          </div>
          <div>
            <label className="block text-sm mb-1">Program studi</label>
            <input value={akun.prodi || '-'} readOnly className={readonly} />
          </div>
          <div>
            <label className="block text-sm mb-1">Ruangan</label>
            <input value={`${room.kode} - ${room.nama}`} readOnly className={readonly} />
          </div>

          <div>
            <label className="block text-sm mb-1">Tanggal penggunaan</label>
            <input name="tanggal" type="date" min={hariIni} value={form.tanggal} onChange={ubah} className={input} />
          </div>
          <div>
            <label className="block text-sm mb-1">Jumlah peserta</label>
            <input name="peserta" type="number" min="1" value={form.peserta} onChange={ubah} className={input} />
          </div>
          <div>
            <label className="block text-sm mb-1">Waktu mulai</label>
            <input name="mulai" type="time" value={form.mulai} onChange={ubah} className={input} />
          </div>
          <div>
            <label className="block text-sm mb-1">Waktu selesai</label>
            <input name="selesai" type="time" value={form.selesai} onChange={ubah} className={input} />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm mb-1">Keperluan penggunaan</label>
          <input name="keperluan" value={form.keperluan} onChange={ubah} className={input} placeholder="Contoh: Diskusi kelompok tugas akhir" />
        </div>

        <div className="mt-4">
          <label className="block text-sm mb-1">Keterangan tambahan (opsional)</label>
          <textarea name="keterangan" rows="3" value={form.keterangan} onChange={ubah} className={input} />
        </div>

        <p className="text-xs text-gray-500 mt-3">
          Durasi maksimal {peng.maksDurasiJam} jam per booking.
        </p>

        {error && <p className="text-red-500 text-sm mt-3">{error}</p>}

        <button
          onClick={kirim}
          className="mt-5 bg-brand-navy text-white px-6 py-2 rounded hover:opacity-90"
        >
          Ajukan Booking
        </button>
      </div>
    </div>
  )
}