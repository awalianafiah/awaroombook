import { useState } from 'react'
import Ikon from '../../components/Ikon'
import HeaderHalaman from '../../components/HeaderHalaman'
import KartuStat from '../../components/KartuStat'
import KeadaanKosong from '../../components/KeadaanKosong'
import { getBuildings, getRooms, tambahGedung, ubahGedung, hapusGedung } from '../../utils/rooms'

const awal = { nama: '', jumlahLantai: '', keterangan: '' }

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
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

  const totalLantai = daftar.reduce((jumlah, g) => jumlah + (Number(g.jumlahLantai) || 0), 0)
  const terisi = daftar.filter((g) => ruangan.some((r) => r.gedung === g.nama)).length

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Kelola Gedung"
        deskripsi="Atur daftar gedung kampus beserta jumlah lantai dan ruangan di dalamnya."
        ikon="building"
      >
        <button
          onClick={tambahBaru}
          className="inline-flex items-center gap-2 bg-brand-lime text-brand-navy text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition"
        >
          <Ikon nama="plus" className="w-4 h-4" />
          Tambah Gedung
        </button>
      </HeaderHalaman>

      {/* Ringkasan */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KartuStat label="Total gedung" nilai={daftar.length} warna="bg-brand-navy" ikon="building" />
        <KartuStat label="Total ruangan" nilai={ruangan.length} warna="bg-brand-sky" ikon="door" />
        <KartuStat label="Total lantai" nilai={totalLantai} warna="bg-brand-lime" ikon="pin" />
        <KartuStat label="Gedung berisi ruangan" nilai={terisi} warna="bg-green-500" ikon="check" />
      </section>

      {pesan && (
        <p className="flex items-center gap-2 text-sm text-brand-navy bg-brand-sky/15 rounded-2xl px-4 py-3">
          <Ikon nama="check" className="w-4 h-4 shrink-0" />
          {pesan}
        </p>
      )}

      {/* Form tambah dan edit */}
      {form && (
        <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6 md:p-8">
          <div className="flex items-start gap-3 mb-5">
            <span className="w-10 h-10 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center shrink-0">
              <Ikon nama={editId ? 'edit' : 'plus'} className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-bold text-brand-navy">{editId ? 'Edit Gedung' : 'Tambah Gedung'}</h2>
              <p className="text-xs text-gray-600">Isi nama dan jumlah lantai gedung.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Kolom label="Nama gedung">
              <input name="nama" value={form.nama} onChange={ubah} className={inputKelas} />
            </Kolom>
            <Kolom label="Jumlah lantai">
              <input
                name="jumlahLantai"
                type="number"
                min="1"
                value={form.jumlahLantai}
                onChange={ubah}
                className={inputKelas}
              />
            </Kolom>
          </div>
          <div className="mt-4">
            <Kolom label="Keterangan (opsional)">
              <input name="keterangan" value={form.keterangan} onChange={ubah} className={inputKelas} />
            </Kolom>
          </div>

          {error && (
            <p className="flex items-center gap-2 text-sm bg-red-100 text-red-700 rounded-xl px-4 py-2.5 mt-4">
              <Ikon nama="info" className="w-4 h-4 shrink-0" />
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2 mt-5">
            <button
              onClick={simpan}
              className="inline-flex items-center gap-2 bg-brand-navy text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:opacity-90 transition"
            >
              <Ikon nama="check" className="w-4 h-4" />
              Simpan
            </button>
            <button
              onClick={() => { setForm(null); setError('') }}
              className="border border-gray-300 text-gray-700 text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-gray-50 transition"
            >
              Batal
            </button>
          </div>
        </section>
      )}

      {/* Daftar gedung */}
      {daftar.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-brand-ice">
          <KeadaanKosong
            ikon="building"
            judul="Belum ada gedung"
            teks="Tambahkan gedung pertama, lalu isi dengan ruangan kelas."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {daftar.map((g) => {
            const isi = ruangan.filter((r) => r.gedung === g.nama)
            const terbuka = buka === g.id
            return (
              <div
                key={g.id}
                className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-brand-ice p-5 pl-6 hover:shadow-md transition"
              >
                <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-brand-sky" />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-12 h-12 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center shrink-0">
                      <Ikon nama="building" className="w-6 h-6" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-brand-navy truncate">{g.nama}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Ikon nama="pin" className="w-4 h-4" />
                          {g.jumlahLantai} lantai
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Ikon nama="door" className="w-4 h-4" />
                          {isi.length} ruangan
                        </span>
                      </div>
                      {g.keterangan && <p className="text-xs text-gray-500 mt-1">{g.keterangan}</p>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setBuka(terbuka ? null : g.id)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy bg-brand-mist hover:bg-brand-ice px-3 py-2 rounded-xl transition"
                    >
                      <Ikon nama={terbuka ? 'close' : 'door'} className="w-4 h-4" />
                      {terbuka ? 'Tutup' : 'Lihat ruangan'}
                    </button>
                    <button
                      onClick={() => edit(g)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy border border-brand-sky/40 hover:bg-brand-mist px-3 py-2 rounded-xl transition"
                    >
                      <Ikon nama="edit" className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => hapus(g)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 px-3 py-2 rounded-xl transition"
                    >
                      <Ikon nama="trash" className="w-4 h-4" />
                      Hapus
                    </button>
                  </div>
                </div>

                {terbuka && (
                  <div className="mt-4 border-t border-brand-ice pt-4">
                    {isi.length === 0 ? (
                      <p className="text-sm text-gray-600 bg-brand-snow rounded-xl px-4 py-3">
                        Belum ada ruangan di gedung ini.
                      </p>
                    ) : (
                      <ul className="grid sm:grid-cols-2 gap-3">
                        {isi.map((r) => (
                          <li
                            key={r.id}
                            className="flex items-center gap-3 rounded-xl bg-brand-snow px-4 py-3"
                          >
                            <span className="text-brand-navy">
                              <Ikon nama="door" className="w-5 h-5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-brand-navy truncate">
                                {r.kode} - {r.nama}
                              </p>
                              <p className="text-xs text-gray-600">
                                Lantai {r.lantai} • {r.kapasitas} orang
                              </p>
                            </div>
                          </li>
                        ))}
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