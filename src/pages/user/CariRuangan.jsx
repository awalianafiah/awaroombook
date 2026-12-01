import { useState } from 'react'
import Ikon from '../../components/Ikon'
import HeaderHalaman from '../../components/HeaderHalaman'
import KartuStat from '../../components/KartuStat'
import KeadaanKosong from '../../components/KeadaanKosong'
import RoomCard from '../../components/RoomCard'
import { getRooms } from '../../utils/rooms'
import { isRoomFree } from '../../utils/bookings'

const awal = { gedung: '', lantai: '', kapasitas: '', fasilitas: '', tanggal: '', mulai: '', selesai: '' }

const input =
  'w-full rounded-xl border border-brand-sky/40 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky/50'

function Kolom({ label, ikon, children }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-xs font-semibold text-brand-navy mb-1.5">
        <Ikon nama={ikon} className="w-3.5 h-3.5" />
        {label}
      </label>
      {children}
    </div>
  )
}

export default function CariRuangan() {
  const rooms = getRooms()
  const [f, setF] = useState(awal)
  const ubah = (e) => setF({ ...f, [e.target.name]: e.target.value })

  const gedungList = [...new Set(rooms.map((r) => r.gedung))]
  const lantaiList = [...new Set(rooms.map((r) => r.lantai))].sort()
  const fasilitasList = [...new Set(rooms.flatMap((r) => r.fasilitas))]

  const waktuLengkap = f.tanggal && f.mulai && f.selesai
  const waktuSalah = waktuLengkap && f.selesai <= f.mulai

  const hasil = rooms.filter(
    (r) =>
      (!f.gedung || r.gedung === f.gedung) &&
      (!f.lantai || r.lantai === Number(f.lantai)) &&
      (!f.kapasitas || r.kapasitas >= Number(f.kapasitas)) &&
      (!f.fasilitas || r.fasilitas.includes(f.fasilitas)) &&
      (!waktuLengkap || waktuSalah || isRoomFree(r.id, f.tanggal, f.mulai, f.selesai))
  )

  const hariIni = new Date().toISOString().split('T')[0]

  const filterAktif = Object.values(f).filter(Boolean).length
  const totalTersedia = rooms.filter((r) => r.status === 'tersedia').length

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Cari Ruangan"
        deskripsi="Saring berdasarkan gedung, kapasitas, fasilitas, dan waktu untuk menemukan ruangan yang pas."
        ikon="search"
      />

      {/* Ringkasan */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KartuStat label="Total ruangan" nilai={rooms.length} warna="bg-brand-navy" ikon="door" />
        <KartuStat label="Cocok dengan filter" nilai={hasil.length} warna="bg-brand-lime" ikon="check" />
        <KartuStat label="Jumlah gedung" nilai={gedungList.length} warna="bg-brand-sky" ikon="building" />
        <KartuStat label="Berstatus tersedia" nilai={totalTersedia} warna="bg-green-500" ikon="clock" />
      </section>

      {/* Panel filter */}
      <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center">
              <Ikon nama="filter" className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-bold text-brand-navy">Filter Pencarian</h2>
              <p className="text-xs text-gray-600">
                {filterAktif > 0 ? `${filterAktif} filter aktif` : 'Belum ada filter aktif'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setF(awal)}
            className="inline-flex items-center gap-2 border border-brand-navy text-brand-navy rounded-xl px-4 py-2 text-sm font-semibold hover:bg-brand-mist transition"
          >
            <Ikon nama="refresh" className="w-4 h-4" />
            Reset filter
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Kolom label="Gedung" ikon="building">
            <select name="gedung" value={f.gedung} onChange={ubah} className={input}>
              <option value="">Semua gedung</option>
              {gedungList.map((g) => <option key={g}>{g}</option>)}
            </select>
          </Kolom>

          <Kolom label="Lantai" ikon="pin">
            <select name="lantai" value={f.lantai} onChange={ubah} className={input}>
              <option value="">Semua lantai</option>
              {lantaiList.map((l) => <option key={l} value={l}>Lantai {l}</option>)}
            </select>
          </Kolom>

          <Kolom label="Kapasitas minimal" ikon="users">
            <input
              name="kapasitas"
              type="number"
              min="1"
              value={f.kapasitas}
              onChange={ubah}
              placeholder="Contoh: 30"
              className={input}
            />
          </Kolom>

          <Kolom label="Fasilitas" ikon="settings">
            <select name="fasilitas" value={f.fasilitas} onChange={ubah} className={input}>
              <option value="">Semua fasilitas</option>
              {fasilitasList.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Kolom>
        </div>

        {/* Filter waktu */}
        <div className="mt-5 rounded-2xl border border-brand-lime bg-brand-lime/30 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-brand-navy mb-3">
            <Ikon nama="clock" className="w-4 h-4" />
            Cek ketersediaan pada waktu tertentu
          </p>
          <div className="grid sm:grid-cols-3 gap-4">
            <Kolom label="Tanggal" ikon="calendar">
              <input name="tanggal" type="date" min={hariIni} value={f.tanggal} onChange={ubah} className={input} />
            </Kolom>
            <Kolom label="Jam mulai" ikon="clock">
              <input name="mulai" type="time" value={f.mulai} onChange={ubah} className={input} />
            </Kolom>
            <Kolom label="Jam selesai" ikon="clock">
              <input name="selesai" type="time" value={f.selesai} onChange={ubah} className={input} />
            </Kolom>
          </div>
          <p className="text-xs text-gray-600 mt-3">
            Isi ketiganya untuk hanya menampilkan ruangan yang kosong pada waktu itu.
          </p>
        </div>

        {waktuSalah && (
          <p className="flex items-center gap-2 text-sm bg-red-100 text-red-700 rounded-xl px-4 py-2.5 mt-4">
            <Ikon nama="info" className="w-4 h-4 shrink-0" />
            Jam selesai harus lebih besar dari jam mulai.
          </p>
        )}
      </section>

      {/* Hasil */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold text-brand-navy">Hasil Pencarian</h2>
        <span className="bg-brand-mist text-brand-navy text-xs font-semibold px-3 py-1 rounded-full">
          {hasil.length} ruangan ditemukan
        </span>
      </div>

      {hasil.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-brand-ice">
          <KeadaanKosong
            ikon="search"
            judul="Tidak ada ruangan yang sesuai"
            teks="Coba longgarkan filter, misalnya kurangi kapasitas minimal atau ganti jam."
          >
            <button
              onClick={() => setF(awal)}
              className="inline-flex items-center gap-2 bg-brand-navy text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition"
            >
              <Ikon nama="refresh" className="w-4 h-4" />
              Reset filter
            </button>
          </KeadaanKosong>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {hasil.map((r) => (
            <RoomCard key={r.id} room={r} to={`/user/ruangan/${r.id}`} />
          ))}
        </div>
      )}
    </div>
  )
}