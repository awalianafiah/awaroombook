import { useState } from 'react'
import { getUsers, updateUser, setAktifUser } from '../../utils/auth'
import { getBookings, statusEfektif } from '../../utils/bookings'
import { getRooms } from '../../utils/rooms'

const input = 'w-full border rounded px-3 py-2 text-sm bg-white'

export default function Pengguna() {
  const rooms = getRooms()
  const [daftar, setDaftar] = useState(getUsers().filter((u) => u.role === 'user'))
  const [buka, setBuka] = useState(null)
  const [editEmail, setEditEmail] = useState(null)
  const [form, setForm] = useState({})
  const [cari, setCari] = useState('')
  const [pesan, setPesan] = useState('')

  const bookings = getBookings()
  const muat = () => setDaftar(getUsers().filter((u) => u.role === 'user'))
  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const mulaiEdit = (u) => {
    setEditEmail(u.email)
    setForm({ nama: u.nama, prodi: u.prodi || '', fakultas: u.fakultas || '', telepon: u.telepon || '' })
    setPesan('')
  }

  const simpan = () => {
    if (!form.nama.trim()) {
      setPesan('Nama tidak boleh kosong')
      return
    }
    updateUser(editEmail, form)
    setEditEmail(null)
    setPesan('Data pengguna diperbarui.')
    muat()
  }

  const toggleAktif = (u) => {
    const aksi = u.aktif ? 'menonaktifkan' : 'mengaktifkan'
    if (!window.confirm(`Yakin ingin ${aksi} akun ${u.nama}?`)) return
    setAktifUser(u.email, !u.aktif)
    setPesan(`Akun ${u.nama} ${u.aktif ? 'dinonaktifkan' : 'diaktifkan'}.`)
    muat()
  }

  const tampil = daftar.filter((u) =>
    `${u.nama} ${u.email} ${u.nim || ''}`.toLowerCase().includes(cari.toLowerCase())
  )

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Manajemen Pengguna</h1>

      {pesan && <p className="text-sm bg-brand-sky/20 text-brand-navy rounded px-3 py-2 mb-4">{pesan}</p>}

      <input
        value={cari}
        onChange={(e) => setCari(e.target.value)}
        placeholder="Cari nama, email, atau NIM..."
        className="w-full md:w-80 border rounded px-3 py-2 text-sm bg-white mb-4"
      />

      {tampil.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">Pengguna tidak ditemukan.</div>
      ) : (
        <div className="space-y-3">
          {tampil.map((u) => {
            const riwayat = bookings.filter((b) => b.email === u.email)
            const terbuka = buka === u.email
            const diedit = editEmail === u.email

            return (
              <div key={u.email} className="bg-white rounded-xl shadow p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-semibold">{u.nama}</p>
                    <p className="text-sm text-gray-500">
                      {u.email} • NIM {u.nim || '-'} • {riwayat.length} booking
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-semibold h-fit ${u.aktif ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                    {u.aktif ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>

                <div className="flex gap-3 text-sm mt-3">
                  <button onClick={() => setBuka(terbuka ? null : u.email)} className="text-brand-navy font-semibold hover:underline">
                    {terbuka ? 'Tutup detail' : 'Lihat detail'}
                  </button>
                  <button onClick={() => mulaiEdit(u)} className="text-brand-navy font-semibold hover:underline">Edit</button>
                  <button onClick={() => toggleAktif(u)} className={`font-semibold hover:underline ${u.aktif ? 'text-red-600' : 'text-green-700'}`}>
                    {u.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>

                {diedit && (
                  <div className="border-t mt-3 pt-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm mb-1">Nama</label>
                        <input name="nama" value={form.nama} onChange={ubah} className={input} />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Program studi</label>
                        <input name="prodi" value={form.prodi} onChange={ubah} className={input} />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Fakultas</label>
                        <input name="fakultas" value={form.fakultas} onChange={ubah} className={input} />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Telepon</label>
                        <input name="telepon" value={form.telepon} onChange={ubah} className={input} />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button onClick={simpan} className="bg-brand-navy text-white px-4 py-1.5 rounded text-sm">Simpan</button>
                      <button onClick={() => setEditEmail(null)} className="border px-4 py-1.5 rounded text-sm">Batal</button>
                    </div>
                  </div>
                )}

                {terbuka && (
                  <div className="border-t mt-3 pt-3 text-sm text-gray-600 space-y-1">
                    <p>Program studi: {u.prodi || '-'} • Fakultas: {u.fakultas || '-'}</p>
                    <p>Telepon: {u.telepon || '-'}</p>
                    <p className="font-semibold text-gray-800 pt-2">Riwayat booking</p>
                    {riwayat.length === 0 ? (
                      <p>Belum pernah booking.</p>
                    ) : (
                      <ul className="space-y-1">
                        {riwayat.map((b) => {
                          const room = rooms.find((r) => r.id === b.roomId)
                          return (
                            <li key={b.id}>
                              {room ? room.nama : 'Ruangan'} • {b.tanggal} {b.mulai}-{b.selesai} •{' '}
                              <span className="capitalize">{statusEfektif(b)}</span>
                            </li>
                          )
                        })}
                      </ul>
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