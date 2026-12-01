import { useState } from 'react'
import Ikon from '../../components/Ikon'
import HeaderHalaman from '../../components/HeaderHalaman'
import KartuStat from '../../components/KartuStat'
import KeadaanKosong from '../../components/KeadaanKosong'
import { getRooms } from '../../utils/rooms'
import { getJadwal, tambahJadwal, ubahJadwal, hapusJadwal } from '../../utils/bookings'
import { fmt } from '../../utils/tanggal'

const awal = { roomId: '', tanggal: '', mulai: '', selesai: '', jenis: 'kegiatan', judul: '' }

const inputKelas =
  'w-full rounded-xl border border-brand-sky/40 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky/50'

const labelJenis = { kegiatan: 'Kegiatan kampus', ditutup: 'Ruangan ditutup' }
const warnaJenis = { kegiatan: 'bg-blue-100 text-blue-700', ditutup: 'bg-red-100 text-red-700' }
const garisJenis = { kegiatan: 'bg-brand-sky', ditutup: 'bg-red-500' }
const ikonJenis = { kegiatan: 'building', ditutup: 'lock' }

function Kolom({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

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
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

  const hariIni = fmt(new Date())
  const mendatang = daftar.filter((j) => j.tanggal >= hariIni).length
  const hitung = (jenis) => daftar.filter((j) => j.jenis === jenis).length

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Manajemen Jadwal"
        deskripsi="Atur kegiatan kampus dan penutupan ruangan agar tidak bentrok dengan booking."
        ikon="clock"
      >
        <button
          onClick={tambahBaru}
          disabled={rooms.length === 0}
          className="inline-flex items-center gap-2 bg-brand-lime text-brand-navy text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition disabled:opacity-40"
        >
          <Ikon nama="plus" className="w-4 h-4" />
          Tambah Jadwal
        </button>
      </HeaderHalaman>

      {/* Ringkasan */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KartuStat label="Total jadwal" nilai={daftar.length} warna="bg-brand-navy" ikon="calendar" />
        <KartuStat label="Akan datang" nilai={mendatang} warna="bg-brand-lime" ikon="clock" />
        <KartuStat label="Kegiatan kampus" nilai={hitung('kegiatan')} warna="bg-brand-sky" ikon="building" />
        <KartuStat label="Ruangan ditutup" nilai={hitung('ditutup')} warna="bg-red-500" ikon="lock" />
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
              <h2 className="font-bold text-brand-navy">{editId ? 'Edit Jadwal' : 'Tambah Jadwal'}</h2>
              <p className="text-xs text-gray-600">
                Jadwal yang tersimpan akan tampil di kalender dan memblokir booking pada waktu itu.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Kolom label="Ruangan">
              <select name="roomId" value={form.roomId} onChange={ubah} className={inputKelas}>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{r.kode} - {r.nama}</option>
                ))}
              </select>
            </Kolom>
            <Kolom label="Jenis">
              <select name="jenis" value={form.jenis} onChange={ubah} className={inputKelas}>
                <option value="kegiatan">Kegiatan kampus</option>
                <option value="ditutup">Ruangan ditutup (tidak bisa dipakai)</option>
              </select>
            </Kolom>
            <Kolom label="Tanggal">
              <input name="tanggal" type="date" value={form.tanggal} onChange={ubah} className={inputKelas} />
            </Kolom>
            <div className="grid grid-cols-2 gap-4">
              <Kolom label="Mulai">
                <input name="mulai" type="time" value={form.mulai} onChange={ubah} className={inputKelas} />
              </Kolom>
              <Kolom label="Selesai">
                <input name="selesai" type="time" value={form.selesai} onChange={ubah} className={inputKelas} />
              </Kolom>
            </div>
          </div>

          <div className="mt-4">
            <Kolom label="Judul / keterangan">
              <input
                name="judul"
                value={form.judul}
                onChange={ubah}
                className={inputKelas}
                placeholder="Contoh: Kuliah umum, Perbaikan AC"
              />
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

      {/* Filter ruangan */}
      <section className="bg-white rounded-2xl shadow-sm border border-brand-ice p-3 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy px-2">
          <Ikon nama="filter" className="w-4 h-4" />
          Ruangan
        </span>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-brand-sky/40 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky/50"
        >
          <option value="">Semua ruangan</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>{r.kode} - {r.nama}</option>
          ))}
        </select>
        <span className="md:ml-auto bg-brand-mist text-brand-navy text-xs font-semibold px-3 py-1 rounded-full">
          {tampil.length} jadwal
        </span>
      </section>

      {/* Daftar jadwal */}
      {tampil.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-brand-ice">
          <KeadaanKosong
            ikon="calendar"
            judul="Belum ada jadwal"
            teks="Tambahkan kegiatan kampus atau penutupan ruangan agar tidak bentrok dengan booking."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {tampil.map((j) => {
            const room = rooms.find((r) => r.id === j.roomId)
            const lewat = j.tanggal < hariIni
            return (
              <div
                key={j.id}
                className={`relative overflow-hidden bg-white rounded-2xl shadow-sm border border-brand-ice p-4 pl-6 flex flex-wrap items-center justify-between gap-3 hover:shadow-md transition ${
                  lewat ? 'opacity-70' : ''
                }`}
              >
                <span className={`absolute left-0 top-0 bottom-0 w-1.5 ${garisJenis[j.jenis]}`} />

                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-12 h-12 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center shrink-0">
                    <Ikon nama={ikonJenis[j.jenis]} className="w-6 h-6" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-brand-navy truncate">{j.judul}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Ikon nama="door" className="w-4 h-4" />
                        {room ? `${room.kode} - ${room.nama}` : 'Ruangan dihapus'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Ikon nama="calendar" className="w-4 h-4" />
                        {j.tanggal}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Ikon nama="clock" className="w-4 h-4" />
                        {j.mulai} - {j.selesai}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${warnaJenis[j.jenis]}`}>
                    {labelJenis[j.jenis]}
                  </span>
                  <button
                    onClick={() => edit(j)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy bg-brand-mist hover:bg-brand-ice px-3 py-2 rounded-xl transition"
                  >
                    <Ikon nama="edit" className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => hapus(j)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 px-3 py-2 rounded-xl transition"
                  >
                    <Ikon nama="trash" className="w-4 h-4" />
                    Hapus
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}