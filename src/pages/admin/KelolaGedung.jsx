import { useState } from 'react'
import { getBuildings, getRooms, tambahGedung, ubahGedung, hapusGedung } from '../../utils/rooms'

const awal = { nama: '', jumlahLantai: '', keterangan: '' }
const input = 'w-full border rounded px-3 py-2 text-sm bg-white'

export default function KelolaGedung() {
  const [daftar, setDaftar] = useState(getBuildings())
  const [form, setForm] = useState(null)
  const [editId, setEditId] = useState(null)
  const [buka, setBuka] = useState(null)
  const [error, setError] = useState('')
  const [pesan, setPesan] = useState('')

  const ruangan = getRooms()
  const muat = () => setDaftar(getBuildings())
  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const tambahBaru = () => {
    setForm(awal)
    setEditId(null)
    setError('')
    setPesan('')
  }

  const edit = (g) => {
    setForm({ nama: g.nama, jumlahLantai: g.jumlahLantai, keterangan: g.keterangan })
    setEditId(g.id)
    setError('')
    setPesan('')
  }

  const simpan = () => {
    const hasil = editId ? ubahGedung(editId, form) : tambahGedung(form)
    if (!hasil.ok) {
      setError(hasil.pesan)
      return
    }
    setForm(null)
    setEditId(null)
    setError('')
    setPesan(editId ? 'Gedung diperbarui.' : 'Gedung ditambahkan.')
    muat()
  }

  const hapus = (g) => {
    if (!window.confirm(`Hapus ${g.nama}?`)) return
    const hasil = hapusGedung(g.id)
    setPesan(hasil.ok ? 'Gedung dihapus.' : hasil.pesan)
    muat()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Kelola Gedung</h1>
        <button onClick={tambahBaru} className="bg-gray-800 text-white px-4 py-2 rounded text-sm">
          + Tambah Gedung
        </button>
      </div>

      {pesan && <p className="text-sm bg-brand-sky/20 text-brand-navy rounded px-3 py-2 mb-4">{pesan}</p>}

      {form && (
        <div className="bg-white rounded-xl shadow p-5 mb-6">
          <h2 className="font-semibold mb-3">{editId ? 'Edit Gedung' : 'Tambah Gedung'}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Nama gedung</label>
              <input name="nama" value={form.nama} onChange={ubah} className={input} />
            </div>
            <div>
              <label className="block text-sm mb-1">Jumlah lantai</label>
              <input name="jumlahLantai" type="number" min="1" value={form.jumlahLantai} onChange={ubah} className={input} />
            </div>
          </div>
          <div className="mt-3">
            <label className="block text-sm mb-1">Keterangan (opsional)</label>
            <input name="keterangan" value={form.keterangan} onChange={ubah} className={input} />
          </div>
          {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
          <div className="flex gap-2 mt-4">
            <button onClick={simpan} className="bg-brand-navy text-white px-5 py-2 rounded text-sm">Simpan</button>
            <button onClick={() => { setForm(null); setError('') }} className="border px-5 py-2 rounded text-sm">Batal</button>
          </div>
        </div>
      )}

      {daftar.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">Belum ada gedung.</div>
      ) : (
        <div className="space-y-3">
          {daftar.map((g) => {
            const isi = ruangan.filter((r) => r.gedung === g.nama)
            const terbuka = buka === g.id
            return (
              <div key={g.id} className="bg-white rounded-xl shadow p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-semibold">{g.nama}</p>
                    <p className="text-sm text-gray-500">
                      {g.jumlahLantai} lantai • {isi.length} ruangan
                      {g.keterangan && ` • ${g.keterangan}`}
                    </p>
                  </div>
                  <div className="flex gap-3 text-sm h-fit">
                    <button onClick={() => setBuka(terbuka ? null : g.id)} className="text-brand-navy font-semibold hover:underline">
                      {terbuka ? 'Tutup' : 'Lihat ruangan'}
                    </button>
                    <button onClick={() => edit(g)} className="text-brand-navy font-semibold hover:underline">Edit</button>
                    <button onClick={() => hapus(g)} className="text-red-600 font-semibold hover:underline">Hapus</button>
                  </div>
                </div>

                {terbuka && (
                  <ul className="text-sm text-gray-600 mt-3 border-t pt-3 space-y-1">
                    {isi.length === 0 ? (
                      <li>Belum ada ruangan di gedung ini.</li>
                    ) : (
                      isi.map((r) => (
                        <li key={r.id}>Lantai {r.lantai} • {r.kode} - {r.nama} ({r.kapasitas} orang)</li>
                      ))
                    )}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}