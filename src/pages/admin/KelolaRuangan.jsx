import { useState } from 'react'
import Ikon from '../../components/Ikon'
import HeaderHalaman from '../../components/HeaderHalaman'
import KartuStat from '../../components/KartuStat'
import Lencana from '../../components/Lencana'
import KeadaanKosong from '../../components/KeadaanKosong'
import { getBuildings, getRooms, tambahRuangan, ubahRuangan, hapusRuangan } from '../../utils/rooms'

const awal = {
  kode: '', nama: '', gedung: '', lantai: '', kapasitas: '',
  fasilitas: '', status: 'tersedia', deskripsi: '',
}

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
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

  const tersedia = daftar.filter((r) => r.status === 'tersedia').length
  const totalKapasitas = daftar.reduce((jumlah, r) => jumlah + (Number(r.kapasitas) || 0), 0)

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Kelola Ruangan"
        deskripsi="Tambah, ubah, dan atur status ruangan kelas beserta kapasitas dan fasilitasnya."
        ikon="door"
      >
        <button
          onClick={tambahBaru}
          disabled={gedungList.length === 0}
          className="inline-flex items-center gap-2 bg-brand-lime text-brand-navy text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition disabled:opacity-40"
        >
          <Ikon nama="plus" className="w-4 h-4" />
          Tambah Ruangan
        </button>
      </HeaderHalaman>

      {/* Ringkasan */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KartuStat label="Total ruangan" nilai={daftar.length} warna="bg-brand-navy" ikon="door" />
        <KartuStat label="Tersedia" nilai={tersedia} warna="bg-green-500" ikon="check" />
        <KartuStat label="Sedang digunakan" nilai={daftar.length - tersedia} warna="bg-brand-lime" ikon="clock" />
        <KartuStat label="Total kapasitas" nilai={totalKapasitas} warna="bg-brand-sky" ikon="users" />
      </section>

      {gedungList.length === 0 && (
        <p className="flex items-center gap-2 text-sm bg-yellow-100 text-yellow-800 rounded-2xl px-4 py-3">
          <Ikon nama="info" className="w-4 h-4 shrink-0" />
          Tambahkan gedung dulu di menu Kelola Gedung sebelum menambah ruangan.
        </p>
      )}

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
              <h2 className="font-bold text-brand-navy">{editId ? 'Edit Ruangan' : 'Tambah Ruangan'}</h2>
              <p className="text-xs text-gray-600">Lengkapi data ruangan yang akan tampil ke pengguna.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Kolom label="Kode ruangan">
              <input name="kode" value={form.kode} onChange={ubah} className={inputKelas} placeholder="Contoh: A-103" />
            </Kolom>
            <Kolom label="Nama ruangan">
              <input name="nama" value={form.nama} onChange={ubah} className={inputKelas} />
            </Kolom>
            <Kolom label="Gedung">
              <select name="gedung" value={form.gedung} onChange={ubah} className={inputKelas}>
                {gedungList.map((g) => (
                  <option key={g.id} value={g.nama}>{g.nama}</option>
                ))}
              </select>
            </Kolom>
            <Kolom label="Lantai">
              <input name="lantai" type="number" min="1" value={form.lantai} onChange={ubah} className={inputKelas} />
            </Kolom>
            <Kolom label="Kapasitas (orang)">
              <input name="kapasitas" type="number" min="1" value={form.kapasitas} onChange={ubah} className={inputKelas} />
            </Kolom>
            <Kolom label="Status">
              <select name="status" value={form.status} onChange={ubah} className={inputKelas}>
                <option value="tersedia">Tersedia</option>
                <option value="digunakan">Sedang digunakan</option>
              </select>
            </Kolom>
          </div>

          <div className="mt-4">
            <Kolom label="Fasilitas (pisahkan dengan koma)">
              <input
                name="fasilitas"
                value={form.fasilitas}
                onChange={ubah}
                className={inputKelas}
                placeholder="AC, Proyektor, Whiteboard"
              />
            </Kolom>
          </div>
          <div className="mt-4">
            <Kolom label="Deskripsi">
              <textarea name="deskripsi" rows="2" value={form.deskripsi} onChange={ubah} className={inputKelas} />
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

      {/* Pencarian */}
      <section className="bg-white rounded-2xl shadow-sm border border-brand-ice p-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-navy">
            <Ikon nama="search" className="w-4 h-4" />
          </span>
          <input
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari kode, nama, atau gedung..."
            className="w-full rounded-xl border border-brand-sky/40 bg-white pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky/50"
          />
        </div>
        <span className="bg-brand-mist text-brand-navy text-xs font-semibold px-3 py-1 rounded-full">
          {tampil.length} ruangan
        </span>
      </section>

      {/* Tabel */}
      <div className="bg-white rounded-3xl shadow-sm border border-brand-ice overflow-hidden">
        {tampil.length === 0 ? (
          <KeadaanKosong
            ikon="door"
            judul="Ruangan tidak ditemukan"
            teks="Coba kata kunci lain, atau tambahkan ruangan baru."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-brand-mist text-left text-brand-navy">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Kode</th>
                  <th className="px-5 py-3.5 font-semibold">Nama</th>
                  <th className="px-5 py-3.5 font-semibold">Lokasi</th>
                  <th className="px-5 py-3.5 font-semibold">Kapasitas</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-ice">
                {tampil.map((r) => (
                  <tr key={r.id} className="hover:bg-brand-snow transition">
                    <td className="px-5 py-4">
                      <span className="inline-block bg-brand-navy text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                        {r.kode}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-brand-navy">{r.nama}</p>
                      {r.fasilitas.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {r.fasilitas.slice(0, 3).map((f) => (
                            <span key={f} className="text-[11px] bg-brand-mist text-brand-navy px-2 py-0.5 rounded-full">
                              {f}
                            </span>
                          ))}
                          {r.fasilitas.length > 3 && (
                            <span className="text-[11px] text-gray-500">+{r.fasilitas.length - 3}</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 text-gray-700 whitespace-nowrap">
                      {r.gedung}, lt. {r.lantai}
                    </td>
                    <td className="px-5 py-4 text-gray-700 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Ikon nama="users" className="w-4 h-4" />
                        {r.kapasitas}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <Lencana status={r.status}>
                        {r.status === 'tersedia' ? 'Tersedia' : 'Digunakan'}
                      </Lencana>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button
                          onClick={() => edit(r)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy bg-brand-mist hover:bg-brand-ice px-3 py-1.5 rounded-xl transition"
                        >
                          <Ikon nama="edit" className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => hapus(r)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-xl transition"
                        >
                          <Ikon nama="trash" className="w-4 h-4" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}