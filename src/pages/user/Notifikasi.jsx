import { useState } from 'react'
import Ikon from '../../components/Ikon'
import HeaderHalaman from '../../components/HeaderHalaman'
import KartuStat from '../../components/KartuStat'
import KeadaanKosong from '../../components/KeadaanKosong'
import { getNotif, tandaiDibaca, tandaiSemuaDibaca } from '../../utils/notifications'

const filterList = [
  { id: 'semua', label: 'Semua' },
  { id: 'baru', label: 'Belum dibaca' },
  { id: 'lama', label: 'Sudah dibaca' },
]

const urutanGrup = ['Hari ini', 'Kemarin', 'Sebelumnya']

// Menentukan notifikasi masuk ke kelompok hari yang mana
function labelHari(waktu) {
  const d = new Date(waktu)
  const hariIni = new Date()
  const kemarin = new Date()
  kemarin.setDate(kemarin.getDate() - 1)

  if (d.toDateString() === hariIni.toDateString()) return 'Hari ini'
  if (d.toDateString() === kemarin.toDateString()) return 'Kemarin'
  return 'Sebelumnya'
}

export default function Notifikasi() {
  const user = JSON.parse(localStorage.getItem('user'))
  const [daftar, setDaftar] = useState(getNotif(user.email))
  const [filter, setFilter] = useState('semua')

  const muat = () => setDaftar(getNotif(user.email))
  const belumDibaca = daftar.filter((n) => !n.dibaca).length
  const sudahDibaca = daftar.length - belumDibaca

  const baca = (n) => {
    if (n.dibaca) return
    tandaiDibaca(n.id)
    muat()
  }

  const bacaSemua = () => {
    tandaiSemuaDibaca(user.email)
    muat()
  }

  const tampil = daftar.filter((n) => {
    if (filter === 'baru') return !n.dibaca
    if (filter === 'lama') return n.dibaca
    return true
  })

  const jumlahFilter = { semua: daftar.length, baru: belumDibaca, lama: sudahDibaca }

  // Kelompokkan per hari, urutan di dalam kelompok tetap seperti dari data
  const grup = urutanGrup
    .map((nama) => ({ nama, isi: tampil.filter((n) => labelHari(n.waktu) === nama) }))
    .filter((g) => g.isi.length > 0)

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Notifikasi"
        deskripsi="Kabar terbaru tentang pengajuan dan status booking ruanganmu."
        ikon="bell"
      >
        {belumDibaca > 0 && (
          <button
            onClick={bacaSemua}
            className="inline-flex items-center gap-2 bg-brand-lime text-brand-navy text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition"
          >
            <Ikon nama="check" className="w-4 h-4" />
            Tandai semua sudah dibaca
          </button>
        )}
      </HeaderHalaman>

      {/* Ringkasan */}
      <section className="grid grid-cols-3 gap-4">
        <KartuStat label="Total" nilai={daftar.length} warna="bg-brand-navy" ikon="bell" />
        <KartuStat label="Belum dibaca" nilai={belumDibaca} warna="bg-brand-lime" ikon="info" />
        <KartuStat label="Sudah dibaca" nilai={sudahDibaca} warna="bg-brand-sky" ikon="check" />
      </section>

      {/* Filter */}
      <section className="bg-white rounded-2xl shadow-sm border border-brand-ice p-3 flex flex-wrap gap-2">
        {filterList.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-xl text-sm transition ${
              filter === f.id
                ? 'bg-brand-navy text-white font-semibold shadow-sm'
                : 'text-gray-600 hover:bg-brand-mist'
            }`}
          >
            {f.label}{' '}
            <span className={filter === f.id ? 'text-brand-lime' : 'text-gray-400'}>
              ({jumlahFilter[f.id]})
            </span>
          </button>
        ))}
      </section>

      {tampil.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-brand-ice">
          <KeadaanKosong
            ikon="bell"
            judul={filter === 'baru' ? 'Semua notifikasi sudah dibaca' : 'Belum ada notifikasi'}
            teks="Kabar tentang pengajuan dan persetujuan booking akan muncul di sini."
          />
        </div>
      ) : (
        <div className="space-y-6">
          {grup.map((g) => (
            <section key={g.nama}>
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3 px-1">
                {g.nama}
              </h2>
              <div className="space-y-3">
                {g.isi.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => baca(n)}
                    className={`relative overflow-hidden w-full text-left flex items-start gap-4 rounded-2xl border p-4 pl-5 transition hover:shadow-md ${
                      n.dibaca
                        ? 'bg-white border-brand-ice shadow-sm'
                        : 'bg-brand-lime/30 border-brand-lime shadow-sm'
                    }`}
                  >
                    <span
                      className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                        n.dibaca ? 'bg-gray-300' : 'bg-brand-lime'
                      }`}
                    />
                    <span
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        n.dibaca ? 'bg-brand-mist text-gray-500' : 'bg-brand-navy text-brand-lime'
                      }`}
                    >
                      <Ikon nama={n.dibaca ? 'check' : 'bell'} className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm ${n.dibaca ? 'text-gray-700' : 'text-brand-navy font-semibold'}`}>
                        {n.pesan}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(n.waktu).toLocaleString('id-ID')}
                      </p>
                    </div>
                    {!n.dibaca && (
                      <span className="shrink-0 bg-brand-navy text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                        Baru
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}