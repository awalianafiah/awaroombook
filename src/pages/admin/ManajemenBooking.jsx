import { useState } from 'react'
import { getRooms } from '../../utils/rooms'
import { getBookings, putuskanBooking, statusEfektif } from '../../utils/bookings'

const tabs = ['menunggu', 'disetujui', 'ditolak', 'dibatalkan', 'selesai', 'semua']

const badge = {
  menunggu: 'bg-yellow-100 text-yellow-700',
  disetujui: 'bg-green-100 text-green-700',
  ditolak: 'bg-red-100 text-red-700',
  dibatalkan: 'bg-gray-200 text-gray-600',
  selesai: 'bg-blue-100 text-blue-700',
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

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Manajemen Booking</h1>

      <div className="flex flex-wrap gap-2 mb-5">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded text-sm capitalize ${
              tab === t ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 shadow-sm'
            }`}
          >
            {t} ({jumlah(t)})
          </button>
        ))}
      </div>

      {pesan.teks && (
        <p
          className={`text-sm rounded px-3 py-2 mb-4 ${
            pesan.error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}
        >
          {pesan.teks}
        </p>
      )}

      {tampil.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
          Tidak ada pengajuan pada kategori ini.
        </div>
      ) : (
        <div className="space-y-4">
          {tampil.map((b) => {
            const room = rooms.find((r) => r.id === b.roomId)
            const status = statusEfektif(b)

            return (
              <div key={b.id} className="bg-white rounded-xl shadow p-5">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-semibold">{room ? room.nama : 'Ruangan'}</p>
                    <p className="text-sm text-gray-500">
                      {b.tanggal} • {b.mulai} - {b.selesai} • {b.peserta} peserta
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-semibold capitalize h-fit ${badge[status]}`}>
                    {status}
                  </span>
                </div>

                <div className="text-sm text-gray-600 mt-3 space-y-1">
                  <p>Pemesan: {b.nama} ({b.nim || '-'}) • {b.prodi || '-'}</p>
                  <p>Email: {b.email}</p>
                  <p>Keperluan: {b.keperluan}</p>
                  {b.keterangan && <p>Keterangan: {b.keterangan}</p>}
                  <p>Diajukan: {new Date(b.dibuat).toLocaleString('id-ID')}</p>
                  {b.diputuskan && (
                    <p>Diputuskan: {new Date(b.diputuskan).toLocaleString('id-ID')}</p>
                  )}
                  {b.alasanTolak && (
                    <p className="text-red-600">Alasan penolakan: {b.alasanTolak}</p>
                  )}
                </div>

                {b.status === 'menunggu' && (
                  <div className="mt-4">
                    {tolakId === b.id ? (
                      <div>
                        <textarea
                          rows="2"
                          value={alasan}
                          onChange={(e) => setAlasan(e.target.value)}
                          placeholder="Tulis alasan penolakan..."
                          className="w-full border rounded px-3 py-2 text-sm"
                        />
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => tolak(b)}
                            className="bg-red-600 text-white px-4 py-1.5 rounded text-sm"
                          >
                            Kirim Penolakan
                          </button>
                          <button
                            onClick={() => { setTolakId(null); setAlasan('') }}
                            className="border px-4 py-1.5 rounded text-sm"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => setujui(b)}
                          className="bg-green-600 text-white px-4 py-1.5 rounded text-sm"
                        >
                          Setujui
                        </button>
                        <button
                          onClick={() => { setTolakId(b.id); setAlasan('') }}
                          className="border border-red-600 text-red-600 px-4 py-1.5 rounded text-sm"
                        >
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