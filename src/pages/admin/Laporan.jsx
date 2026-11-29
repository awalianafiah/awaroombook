import { useState } from 'react'
import { getRooms, getBuildings } from '../../utils/rooms'
import { getBookings, statusEfektif } from '../../utils/bookings'
import { namaBulan } from '../../utils/tanggal'

const statusList = ['menunggu', 'disetujui', 'ditolak', 'dibatalkan', 'selesai']

const badge = {
  menunggu: 'bg-yellow-100 text-yellow-700',
  disetujui: 'bg-green-100 text-green-700',
  ditolak: 'bg-red-100 text-red-700',
  dibatalkan: 'bg-gray-200 text-gray-600',
  selesai: 'bg-blue-100 text-blue-700',
}

const warnaBar = {
  menunggu: 'bg-yellow-400',
  disetujui: 'bg-green-500',
  ditolak: 'bg-red-500',
  dibatalkan: 'bg-gray-400',
  selesai: 'bg-blue-500',
}

const awal = { tahun: '', bulan: '', dari: '', sampai: '', gedung: '', roomId: '', status: '' }
const input = 'border rounded px-3 py-2 text-sm bg-white w-full'

export default function Laporan() {
  const rooms = getRooms()
  const gedung = getBuildings()
  const semua = getBookings()
  const [f, setF] = useState(awal)

  const ubah = (e) => {
    const { name, value } = e.target
    const baru = { ...f, [name]: value }
    if (name === 'gedung') baru.roomId = ''
    setF(baru)
  }

  const tahunList = [...new Set(semua.map((b) => b.tanggal.slice(0, 4)))].sort()
  const bulanList = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))
  const ruangPilihan = rooms.filter((r) => !f.gedung || r.gedung === f.gedung)
  const rentangSalah = f.dari && f.sampai && f.dari > f.sampai

  const hasil = semua
    .filter((b) => {
      const room = rooms.find((r) => r.id === b.roomId)
      return (
        (!f.tahun || b.tanggal.slice(0, 4) === f.tahun) &&
        (!f.bulan || b.tanggal.slice(5, 7) === f.bulan) &&
        (!f.dari || b.tanggal >= f.dari) &&
        (!f.sampai || b.tanggal <= f.sampai) &&
        (!f.gedung || (room && room.gedung === f.gedung)) &&
        (!f.roomId || b.roomId === Number(f.roomId)) &&
        (!f.status || statusEfektif(b) === f.status)
      )
    })
    .sort((a, b) => (b.tanggal + b.mulai).localeCompare(a.tanggal + a.mulai))

  const hitung = (s) => hasil.filter((b) => statusEfektif(b) === s).length
  const maksStatus = Math.max(1, ...statusList.map(hitung))

  const perRuangan = rooms
    .map((r) => ({ room: r, jumlah: hasil.filter((b) => b.roomId === r.id).length }))
    .filter((x) => x.jumlah > 0)
    .sort((a, b) => b.jumlah - a.jumlah)
    .slice(0, 8)
  const maksRuangan = Math.max(1, ...perRuangan.map((x) => x.jumlah))

  const namaRuangan = (id) => {
    const r = rooms.find((x) => x.id === id)
    return r ? `${r.kode} - ${r.nama}` : 'Ruangan dihapus'
  }
  const namaGedung = (id) => {
    const r = rooms.find((x) => x.id === id)
    return r ? r.gedung : '-'
  }

  const ekspor = () => {
    const baris = [
      ['Tanggal', 'Mulai', 'Selesai', 'Ruangan', 'Gedung', 'Pemesan', 'NIM', 'Peserta', 'Keperluan', 'Status'],
      ...hasil.map((b) => [
        b.tanggal, b.mulai, b.selesai, namaRuangan(b.roomId), namaGedung(b.roomId),
        b.nama, b.nim || '', b.peserta, b.keperluan, statusEfektif(b),
      ]),
    ]
    const csv = baris
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';'))
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `laporan-booking-${new Date().toLocaleDateString('en-CA')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Laporan dan Statistik</h1>

      <div className="bg-white rounded-xl shadow p-5 mb-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select name="tahun" value={f.tahun} onChange={ubah} className={input}>
          <option value="">Semua tahun</option>
          {tahunList.map((t) => <option key={t}>{t}</option>)}
        </select>

        <select name="bulan" value={f.bulan} onChange={ubah} className={input}>
          <option value="">Semua bulan</option>
          {bulanList.map((b, i) => <option key={b} value={b}>{namaBulan[i]}</option>)}
        </select>

        <input name="dari" type="date" value={f.dari} onChange={ubah} className={input} />
        <input name="sampai" type="date" value={f.sampai} onChange={ubah} className={input} />

        <select name="gedung" value={f.gedung} onChange={ubah} className={input}>
          <option value="">Semua gedung</option>
          {gedung.map((g) => <option key={g.id} value={g.nama}>{g.nama}</option>)}
        </select>

        <select name="roomId" value={f.roomId} onChange={ubah} className={input}>
          <option value="">Semua ruangan</option>
          {ruangPilihan.map((r) => <option key={r.id} value={r.id}>{r.kode} - {r.nama}</option>)}
        </select>

        <select name="status" value={f.status} onChange={ubah} className={`${input} capitalize`}>
          <option value="">Semua status</option>
          {statusList.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        <button
          onClick={() => setF(awal)}
          className="border border-gray-800 text-gray-800 rounded px-3 py-2 text-sm font-semibold"
        >
          Reset filter
        </button>
      </div>

      {rentangSalah && (
        <p className="text-red-500 text-sm mb-4">Tanggal awal tidak boleh lebih besar dari tanggal akhir.</p>
      )}

      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <p className="text-2xl font-bold text-brand-navy">{hasil.length}</p>
          <p className="text-xs text-gray-500">Total booking</p>
        </div>
        {statusList.map((s) => (
          <div key={s} className="bg-white rounded-xl shadow p-4 text-center">
            <p className="text-2xl font-bold text-brand-navy">{hitung(s)}</p>
            <p className="text-xs text-gray-500 capitalize">{s}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <section className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold mb-4">Booking per Status</h2>
          <div className="space-y-2">
            {statusList.map((s) => (
              <div key={s} className="flex items-center gap-2 text-sm">
                <span className="w-20 capitalize text-gray-600">{s}</span>
                <div className="flex-1 bg-gray-100 rounded h-4">
                  <div
                    className={`h-4 rounded ${warnaBar[s]}`}
                    style={{ width: `${(hitung(s) / maksStatus) * 100}%` }}
                  />
                </div>
                <span className="w-6 text-right">{hitung(s)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold mb-4">Ruangan Paling Sering Dipesan</h2>
          {perRuangan.length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada data.</p>
          ) : (
            <div className="space-y-2">
              {perRuangan.map(({ room, jumlah }) => (
                <div key={room.id} className="flex items-center gap-2 text-sm">
                  <span className="w-24 truncate text-gray-600">{room.kode}</span>
                  <div className="flex-1 bg-gray-100 rounded h-4">
                    <div
                      className="h-4 rounded bg-brand-navy"
                      style={{ width: `${(jumlah / maksRuangan) * 100}%` }}
                    />
                  </div>
                  <span className="w-6 text-right">{jumlah}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="flex justify-between items-center mb-3">
        <h2 className="font-semibold">Detail Booking ({hasil.length})</h2>
        <button
          onClick={ekspor}
          disabled={hasil.length === 0}
          className="bg-gray-800 text-white px-4 py-2 rounded text-sm disabled:opacity-40"
        >
          Ekspor CSV
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Jam</th>
              <th className="px-4 py-3">Ruangan</th>
              <th className="px-4 py-3">Pemesan</th>
              <th className="px-4 py-3">Peserta</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {hasil.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                  Tidak ada data yang sesuai dengan filter.
                </td>
              </tr>
            ) : (
              hasil.map((b) => {
                const s = statusEfektif(b)
                return (
                  <tr key={b.id} className="border-t">
                    <td className="px-4 py-3 whitespace-nowrap">{b.tanggal}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{b.mulai} - {b.selesai}</td>
                    <td className="px-4 py-3">{namaRuangan(b.roomId)}</td>
                    <td className="px-4 py-3">{b.nama}</td>
                    <td className="px-4 py-3">{b.peserta}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs capitalize ${badge[s]}`}>{s}</span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}