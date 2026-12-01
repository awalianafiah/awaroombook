import { useState } from 'react'
import Ikon from '../../components/Ikon'
import Avatar from '../../components/Avatar'
import HeaderHalaman from '../../components/HeaderHalaman'
import KartuStat from '../../components/KartuStat'
import Lencana from '../../components/Lencana'
import KeadaanKosong from '../../components/KeadaanKosong'
import { getUsers, updateUser, setAktifUser } from '../../utils/auth'
import { getBookings, statusEfektif } from '../../utils/bookings'
import { getRooms } from '../../utils/rooms'

const inputKelas =
  'w-full rounded-xl border border-brand-sky/40 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky/50'

function Kolom({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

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

  const aktif = daftar.filter((u) => u.aktif).length
  const bookingPengguna = bookings.filter((b) => daftar.some((u) => u.email === b.email)).length

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Manajemen Pengguna"
        deskripsi="Pantau akun mahasiswa, ubah data, dan atur status aktif atau nonaktif."
        ikon="users"
      />

      {/* Ringkasan */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KartuStat label="Total pengguna" nilai={daftar.length} warna="bg-brand-navy" ikon="users" />
        <KartuStat label="Akun aktif" nilai={aktif} warna="bg-green-500" ikon="check" />
        <KartuStat label="Akun nonaktif" nilai={daftar.length - aktif} warna="bg-gray-400" ikon="lock" />
        <KartuStat label="Total booking" nilai={bookingPengguna} warna="bg-brand-lime" ikon="clipboard" />
      </section>

      {pesan && (
        <p className="flex items-center gap-2 text-sm text-brand-navy bg-brand-sky/15 rounded-2xl px-4 py-3">
          <Ikon nama="info" className="w-4 h-4 shrink-0" />
          {pesan}
        </p>
      )}

      {/* Pencarian */}
      <section className="bg-white rounded-2xl shadow-sm border border-brand-ice p-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-navy">
            <Ikon nama="search" className="w-4 h-4" />
          </span>
          <input
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari nama, email, atau NIM..."
            className="w-full rounded-xl border border-brand-sky/40 bg-white pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky/50"
          />
        </div>
        <span className="bg-brand-mist text-brand-navy text-xs font-semibold px-3 py-1 rounded-full">
          {tampil.length} pengguna
        </span>
      </section>

      {tampil.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-brand-ice">
          <KeadaanKosong
            ikon="users"
            judul="Pengguna tidak ditemukan"
            teks="Coba kata kunci lain, atau tunggu mahasiswa mendaftar."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {tampil.map((u) => {
            const riwayat = bookings.filter((b) => b.email === u.email)
            const terbuka = buka === u.email
            const diedit = editEmail === u.email

            return (
              <div
                key={u.email}
                className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-brand-ice p-5 pl-6 hover:shadow-md transition"
              >
                <span className={`absolute left-0 top-0 bottom-0 w-1.5 ${u.aktif ? 'bg-green-500' : 'bg-gray-400'}`} />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 min-w-0">
                    <Avatar nama={u.nama} foto={u.foto} className="w-14 h-14 text-lg ring-2" />
                    <div className="min-w-0">
                      <p className="font-bold text-brand-navy truncate">{u.nama}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Ikon nama="mail" className="w-4 h-4" />
                          {u.email}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Ikon nama="idcard" className="w-4 h-4" />
                          NIM {u.nim || '-'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Ikon nama="clipboard" className="w-4 h-4" />
                          {riwayat.length} booking
                        </span>
                      </div>
                    </div>
                  </div>
                  <Lencana status={u.aktif ? 'tersedia' : 'dibatalkan'}>
                    {u.aktif ? 'Aktif' : 'Nonaktif'}
                  </Lencana>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  <button
                    onClick={() => setBuka(terbuka ? null : u.email)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy bg-brand-mist hover:bg-brand-ice px-3 py-2 rounded-xl transition"
                  >
                    <Ikon nama={terbuka ? 'close' : 'info'} className="w-4 h-4" />
                    {terbuka ? 'Tutup detail' : 'Lihat detail'}
                  </button>
                  <button
                    onClick={() => mulaiEdit(u)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy border border-brand-sky/40 hover:bg-brand-mist px-3 py-2 rounded-xl transition"
                  >
                    <Ikon nama="edit" className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => toggleAktif(u)}
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-xl border transition ${
                      u.aktif
                        ? 'text-red-600 border-red-200 hover:bg-red-50'
                        : 'text-green-700 border-green-200 hover:bg-green-50'
                    }`}
                  >
                    <Ikon nama={u.aktif ? 'lock' : 'check'} className="w-4 h-4" />
                    {u.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>

                {diedit && (
                  <div className="mt-4 border-t border-brand-ice pt-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Kolom label="Nama">
                        <input name="nama" value={form.nama} onChange={ubah} className={inputKelas} />
                      </Kolom>
                      <Kolom label="Program studi">
                        <input name="prodi" value={form.prodi} onChange={ubah} className={inputKelas} />
                      </Kolom>
                      <Kolom label="Fakultas">
                        <input name="fakultas" value={form.fakultas} onChange={ubah} className={inputKelas} />
                      </Kolom>
                      <Kolom label="Telepon">
                        <input name="telepon" value={form.telepon} onChange={ubah} className={inputKelas} />
                      </Kolom>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                      <button
                        onClick={simpan}
                        className="inline-flex items-center gap-2 bg-brand-navy text-white text-sm font-semibold px-5 py-2 rounded-xl hover:opacity-90 transition"
                      >
                        <Ikon nama="check" className="w-4 h-4" />
                        Simpan
                      </button>
                      <button
                        onClick={() => setEditEmail(null)}
                        className="border border-gray-300 text-gray-700 text-sm font-semibold px-5 py-2 rounded-xl hover:bg-gray-50 transition"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                {terbuka && (
                  <div className="mt-4 border-t border-brand-ice pt-4">
                    <div className="grid sm:grid-cols-3 gap-3">
                      {[
                        { ikon: 'book', label: 'Program studi', nilai: u.prodi || '-' },
                        { ikon: 'building', label: 'Fakultas', nilai: u.fakultas || '-' },
                        { ikon: 'phone', label: 'Telepon', nilai: u.telepon || '-' },
                      ].map((d) => (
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

                    <p className="font-bold text-brand-navy mt-5 mb-3">Riwayat booking</p>
                    {riwayat.length === 0 ? (
                      <p className="text-sm text-gray-600 bg-brand-snow rounded-xl px-4 py-3">
                        Belum pernah booking.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {riwayat.map((b) => {
                          const room = rooms.find((r) => r.id === b.roomId)
                          return (
                            <li
                              key={b.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-ice px-4 py-2.5 text-sm"
                            >
                              <span className="text-gray-800">
                                <span className="font-semibold text-brand-navy">{room ? room.nama : 'Ruangan'}</span>
                                {' '}• {b.tanggal} {b.mulai}-{b.selesai}
                              </span>
                              <Lencana status={statusEfektif(b)} />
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