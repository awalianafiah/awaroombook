import { useState } from 'react'
import { getBuildings, getRooms, tambahRuangan, ubahRuangan, hapusRuangan } from '../../utils/rooms'

const awal = {
  kode: '', nama: '', gedung: '', lantai: '', kapasitas: '',
  fasilitas: '', status: 'tersedia', deskripsi: '',
}
const input = 'w-full border rounded px-3 py-2 text-sm bg-white'

export default function KelolaRuangan() {
  const [daftar, setDaftar] = useState(getRooms())
  const [form, setForm] = useState(null)
  const [editId, setEditId] = useState(null)
  const [cari, setCari] = useState('')
  const [error, setError] = useState('')
  const [pesan, setPesan] = useState('')

  const gedungList = getBuildings()
  const muat = () => setDaftar(getRooms())
  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const tambahBaru = () => {
    setForm({ ...awal, gedung: gedungList[0] ? gedungList[0].nama : '' })
    setEditId(null)
    setError('')
    setPesan('')
  }

  const edit = (r) => {
    setForm({ ...r, fasilitas: r.fasilitas.join(', ') })
    setEditId(r.id)
    setError('')
    setPesan('')
  }

  const simpan = () => {
    const hasil = editId ? ubahRuangan(editId, form) : tambahRuangan(form)
    if (!hasil.ok) {
      setError(hasil.pesan)
      return
    }
    setForm(null)
    setEditId(null)
    setError('')
    setPesan(editId ? 'Ruangan diperbarui.' : 'Ruangan ditambahkan.')
    muat()
  }

  const hapus = (r) => {
    if (!window.confirm(`Hapus ${r.nama}?`)) return
    const hasil = hapusRuangan(r.id)
    setPesan(hasil.ok ? 'Ruangan dihapus.' : hasil.pesan)
    muat()
  }

  const tampil = daftar.filter((r) =>
    `${r.kode} ${r.nama} ${r.gedung}`.toLowerCase().includes(cari.toLowerCase())
  )

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Kelola Ruangan</h1>
        <button
          onClick={tambahBaru}
          disabled={gedungList.length === 0}
          className="bg-gray-800 text-white px-4 py-2 rounded text-sm disabled:opacity-40"
        >
          + Tambah Ruangan
        </button>
      </div>

      {gedungList.length === 0 && (
        <p className="text-sm bg-yellow-100 text-yellow-700 rounded px-3 py-2 mb-4">
          Tambahkan gedung dulu di menu Kelola Gedung sebelum menambah ruangan.
        </p>
      )}

      {pesan && <p className="text-sm bg-brand-sky/20 text-brand-navy rounded px-3 py-2 mb-4">{pesan}</p>}

      {form && (
        <div className="bg-white rounded-xl shadow p-5 mb-6">
          <h2 className="font-semibold mb-3">{editId ? 'Edit Ruangan' : 'Tambah Ruangan'}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Kode ruangan</label>
              <input name="kode" value={form.kode} onChange={ubah} className={input} placeholder="Contoh: A-103" />
            </div>
            <div>
              <label className="block text-sm mb-1">Nama ruangan</label>
              <input name="nama" value={form.nama} onChange={ubah} className={input} />
            </div>
            <div>
              <label className="block text-sm mb-1">Gedung</label>
              <select name="gedung" value={form.gedung} onChange={ubah} className={input}>
                {gedungList.map((g) => (
                  <option key={g.id} value={g.nama}>{g.nama}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Lantai</label>
              <input name="lantai" type="number" min="1" value={form.lantai} onChange={ubah} className={input} />
            </div>
            <div>
              <label className="block text-sm mb-1">Kapasitas (orang)</label>
              <input name="kapasitas" type="number" min="1" value={form.kapasitas} onChange={ubah} className={input} />
            </div>
            <div>
              <label className="block text-sm mb-1">Status</label>
              <select name="status" value={form.status} onChange={ubah} className={input}>
                <option value="tersedia">Tersedia</option>
                <option value="digunakan">Sedang digunakan</option>
              </select>
            </div>
          </div>

          <div className="mt-3">
            <label className="block text-sm mb-1">Fasilitas (pisahkan dengan koma)</label>
            <input name="fasilitas" value={form.fasilitas} onChange={ubah} className={input} placeholder="AC, Proyektor, Whiteboard" />
          </div>
          <div className="mt-3">
            <label className="block text-sm mb-1">Deskripsi</label>
            <textarea name="deskripsi" rows="2" value={form.deskripsi} onChange={ubah} className={input} />
          </div>

          {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
          <div className="flex gap-2 mt-4">
            <button onClick={simpan} className="bg-brand-navy text-white px-5 py-2 rounded text-sm">Simpan</button>
            <button onClick={() => { setForm(null); setError('') }} className="border px-5 py-2 rounded text-sm">Batal</button>
          </div>
        </div>
      )}

      <input
        value={cari}
        onChange={(e) => setCari(e.target.value)}
        placeholder="Cari kode, nama, atau gedung..."
        className="w-full md:w-80 border rounded px-3 py-2 text-sm bg-white mb-4"
      />

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-3">Kode</th>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Lokasi</th>
              <th className="px-4 py-3">Kapasitas</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {tampil.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-500">Ruangan tidak ditemukan.</td>
              </tr>
            ) : (
              tampil.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="px-4 py-3 font-semibold">{r.kode}</td>
                  <td className="px-4 py-3">{r.nama}</td>
                  <td className="px-4 py-3">{r.gedung}, lt. {r.lantai}</td>
                  <td className="px-4 py-3">{r.kapasitas}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs ${r.status === 'tersedia' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {r.status === 'tersedia' ? 'Tersedia' : 'Digunakan'}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button onClick={() => edit(r)} className="text-brand-navy font-semibold hover:underline mr-3">Edit</button>
                    <button onClick={() => hapus(r)} className="text-red-600 font-semibold hover:underline">Hapus</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}