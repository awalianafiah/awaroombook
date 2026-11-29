import { useState } from 'react'
import { getRooms } from '../../utils/rooms'
import { getJadwal, tambahJadwal, ubahJadwal, hapusJadwal } from '../../utils/bookings'

const awal = { roomId: '', tanggal: '', mulai: '', selesai: '', jenis: 'kegiatan', judul: '' }
const input = 'w-full border rounded px-3 py-2 text-sm bg-white'

const labelJenis = { kegiatan: 'Kegiatan kampus', ditutup: 'Ruangan ditutup' }
const warnaJenis = { kegiatan: 'bg-blue-100 text-blue-700', ditutup: 'bg-red-100 text-red-700' }

export default function ManajemenJadwal() {
  const rooms = getRooms()
  const [daftar, setDaftar] = useState(getJadwal())
  const [form, setForm] = useState(null)
  const [editId, setEditId] = useState(null)
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')
  const [pesan, setPesan] = useState('')

  const muat = () => setDaftar(getJadwal())
  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const tambahBaru = () => {
    setForm({ ...awal, roomId: rooms[0] ? rooms[0].id : '' })
    setEditId(null)
    setError('')
    setPesan('')
  }

  const edit = (j) => {
    setForm({
      roomId: j.roomId,
      tanggal: j.tanggal,
      mulai: j.mulai,
      selesai: j.selesai,
      jenis: j.jenis,
      judul: j.judul,
    })
    setEditId(j.id)
    setError('')
    setPesan('')
  }

  const simpan = () => {
    const hasil = editId ? ubahJadwal(editId, form) : tambahJadwal(form)
    if (!hasil.ok) {
      setError(hasil.pesan)
      return
    }
    setForm(null)
    setEditId(null)
    setError('')
    setPesan(editId ? 'Jadwal diperbarui.' : 'Jadwal ditambahkan.')
    muat()
  }

  const hapus = (j) => {
    if (!window.confirm(`Hapus jadwal "${j.judul}"?`)) return
    hapusJadwal(j.id)
    setPesan('Jadwal dihapus.')
    muat()
  }

  const tampil = daftar
    .filter((j) => !filter || j.roomId === Number(filter))
    .sort((a, b) => (a.tanggal + a.mulai).localeCompare(b.tanggal + b.mulai))

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Manajemen Jadwal</h1>
        <button
          onClick={tambahBaru}
          disabled={rooms.length === 0}
          className="bg-gray-800 text-white px-4 py-2 rounded text-sm disabled:opacity-40"
        >
          + Tambah Jadwal
        </button>
      </div>

      {pesan && <p className="text-sm bg-brand-sky/20 text-brand-navy rounded px-3 py-2 mb-4">{pesan}</p>}

      {form && (
        <div className="bg-white rounded-xl shadow p-5 mb-6">
          <h2 className="font-semibold mb-3">{editId ? 'Edit Jadwal' : 'Tambah Jadwal'}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Ruangan</label>
              <select name="roomId" value={form.roomId} onChange={ubah} className={input}>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{r.kode} - {r.nama}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Jenis</label>
              <select name="jenis" value={form.jenis} onChange={ubah} className={input}>
                <option value="kegiatan">Kegiatan kampus</option>
                <option value="ditutup">Ruangan ditutup (tidak bisa dipakai)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Tanggal</label>
              <input name="tanggal" type="date" value={form.tanggal} onChange={ubah} className={input} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm mb-1">Mulai</label>
                <input name="mulai" type="time" value={form.mulai} onChange={ubah} className={input} />
              </div>
              <div>
                <label className="block text-sm mb-1">Selesai</label>
                <input name="selesai" type="time" value={form.selesai} onChange={ubah} className={input} />
              </div>
            </div>
          </div>
          <div className="mt-3">
            <label className="block text-sm mb-1">Judul / keterangan</label>
            <input name="judul" value={form.judul} onChange={ubah} className={input} placeholder="Contoh: Kuliah umum, Perbaikan AC" />
          </div>

          {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
          <div className="flex gap-2 mt-4">
            <button onClick={simpan} className="bg-brand-navy text-white px-5 py-2 rounded text-sm">Simpan</button>
            <button onClick={() => { setForm(null); setError('') }} className="border px-5 py-2 rounded text-sm">Batal</button>
          </div>
        </div>
      )}

      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="border rounded px-3 py-2 text-sm bg-white mb-4"
      >
        <option value="">Semua ruangan</option>
        {rooms.map((r) => (
          <option key={r.id} value={r.id}>{r.kode} - {r.nama}</option>
        ))}
      </select>

      {tampil.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
          Belum ada jadwal kegiatan atau penutupan ruangan.
        </div>
      ) : (
        <div className="space-y-3">
          {tampil.map((j) => {
            const room = rooms.find((r) => r.id === j.roomId)
            return (
              <div key={j.id} className="bg-white rounded-xl shadow p-4 flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-semibold">{j.judul}</p>
                  <p className="text-sm text-gray-500">
                    {room ? `${room.kode} - ${room.nama}` : 'Ruangan dihapus'} • {j.tanggal} • {j.mulai} - {j.selesai}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${warnaJenis[j.jenis]}`}>
                    {labelJenis[j.jenis]}
                  </span>
                  <button onClick={() => edit(j)} className="text-brand-navy font-semibold hover:underline">Edit</button>
                  <button onClick={() => hapus(j)} className="text-red-600 font-semibold hover:underline">Hapus</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}