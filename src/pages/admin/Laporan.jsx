import { useState } from 'react'
import Ikon from '../../components/Ikon'
import HeaderHalaman from '../../components/HeaderHalaman'
import KartuStat from '../../components/KartuStat'
import Lencana from '../../components/Lencana'
import KeadaanKosong from '../../components/KeadaanKosong'
import { getRooms, getBuildings } from '../../utils/rooms'
import { getBookings, statusEfektif } from '../../utils/bookings'
import { namaBulan } from '../../utils/tanggal'

const statusList = ['menunggu', 'disetujui', 'ditolak', 'dibatalkan', 'selesai']

// Warna grafik donat. Biru mengikuti tema, sisanya tetap karena membawa arti
const warnaDonat = {
  menunggu: '#facc15',
  disetujui: '#22c55e',
  ditolak: '#ef4444',
  dibatalkan: '#9ca3af',
  selesai: 'var(--tema-biru)',
}

const warnaTitik = {
  menunggu: 'bg-yellow-400',
  disetujui: 'bg-green-500',
  ditolak: 'bg-red-500',
  dibatalkan: 'bg-gray-400',
  selesai: 'bg-brand-sky',
}

const awal = { tahun: '', bulan: '', dari: '', sampai: '', gedung: '', roomId: '', status: '' }

const inputKelas =
  'w-full rounded-xl border border-brand-sky/40 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky/50'

const KELILING = 2 * Math.PI * 40

function Kolom({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-brand-navy mb-1.5">{label}</label>
      {children}
    </div>
  )
}

function KepalaKartu({ ikon, judul, teks }) {
  return (
    <div className="flex items-start gap-3 mb-5">
      <span className="w-10 h-10 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center shrink-0">
        <Ikon nama={ikon} className="w-5 h-5" />
      </span>
      <div>
        <h2 className="font-bold text-brand-navy">{judul}</h2>
        <p className="text-xs text-gray-600">{teks}</p>
      </div>
    </div>
  )
}

export default function Laporan() {
  const rooms = getRooms()
  const gedung = getBuildings()
  const semua = getBookings()
  const [f, setF] = useState(awal)

  const ubah = (e) => {
    const { name, value } = e.target
    const baru = { ...f, [name]: value }
    if (name === 'gedung') baru.roomId = ''
    setF(baru)
  }

  const tahunList = [...new Set(semua.map((b) => b.tanggal.slice(0, 4)))].sort()
  const bulanList = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))
  const ruangPilihan = rooms.filter((r) => !f.gedung || r.gedung === f.gedung)
  const rentangSalah = f.dari && f.sampai && f.dari > f.sampai
  const filterAktif = Object.values(f).filter(Boolean).length

  const hasil = semua
    .filter((b) => {
      const room = rooms.find((r) => r.id === b.roomId)
      return (
        (!f.tahun || b.tanggal.slice(0, 4) === f.tahun) &&
        (!f.bulan || b.tanggal.slice(5, 7) === f.bulan) &&
        (!f.dari || b.tanggal >= f.dari) &&
        (!f.sampai || b.tanggal <= f.sampai) &&
        (!f.gedung || (room && room.gedung === f.gedung)) &&
        (!f.roomId || b.roomId === Number(f.roomId)) &&
        (!f.status || statusEfektif(b) === f.status)
      )
    })
    .sort((a, b) => (b.tanggal + b.mulai).localeCompare(a.tanggal + a.mulai))

  const hitung = (s) => hasil.filter((b) => statusEfektif(b) === s).length
  const total = hasil.length

  const perRuangan = rooms
    .map((r) => ({ room: r, jumlah: hasil.filter((b) => b.roomId === r.id).length }))
    .filter((x) => x.jumlah > 0)
    .sort((a, b) => b.jumlah - a.jumlah)
    .slice(0, 8)
  const maksRuangan = Math.max(1, ...perRuangan.map((x) => x.jumlah))

  // Jumlah booking per bulan (dari data yang sudah tersaring)
  const perBulan = bulanList.map((b, i) => ({
    label: namaBulan[i].slice(0, 3),
    jumlah: hasil.filter((x) => x.tanggal.slice(5, 7) === b).length,
  }))
  const maksBulan = Math.max(1, ...perBulan.map((x) => x.jumlah))

  // Potongan grafik donat
  let geser = 0
  const potongan = statusList.map((s) => {
    const n = hitung(s)
    const panjang = total ? (n / total) * KELILING : 0
    const p = { s, n, panjang, geser }
    geser += panjang
    return p
  })

  const disetujui = hitung('disetujui')
  const diputuskan = disetujui + hitung('ditolak')
  const tingkatSetuju = diputuskan ? Math.round((disetujui / diputuskan) * 100) : 0

  const namaRuangan = (id) => {
    const r = rooms.find((x) => x.id === id)
    return r ? `${r.kode} - ${r.nama}` : 'Ruangan dihapus'
  }
  const namaGedung = (id) => {
    const r = rooms.find((x) => x.id === id)
    return r ? r.gedung : '-'
  }

  const ekspor = () => {
    const baris = [
      ['Tanggal', 'Mulai', 'Selesai', 'Ruangan', 'Gedung', 'Pemesan', 'NIM', 'Peserta', 'Keperluan', 'Status'],
      ...hasil.map((b) => [
        b.tanggal, b.mulai, b.selesai, namaRuangan(b.roomId), namaGedung(b.roomId),
        b.nama, b.nim || '', b.peserta, b.keperluan, statusEfektif(b),
      ]),
    ]
    const csv = baris
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';'))
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `laporan-booking-${new Date().toLocaleDateString('en-CA')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Laporan dan Statistik"
        deskripsi="Analisis pemakaian ruangan, lalu unduh datanya sebagai file CSV."
        ikon="chart"
      >
        <button
          onClick={ekspor}
          disabled={hasil.length === 0}
          className="inline-flex items-center gap-2 bg-brand-lime text-brand-navy text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition disabled:opacity-40"
        >
          <Ikon nama="download" className="w-4 h-4" />
          Ekspor CSV
        </button>
      </HeaderHalaman>

      {/* Filter */}
      <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center">
              <Ikon nama="filter" className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-bold text-brand-navy">Filter Laporan</h2>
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
          <Kolom label="Tahun">
            <select name="tahun" value={f.tahun} onChange={ubah} className={inputKelas}>
              <option value="">Semua tahun</option>
              {tahunList.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Kolom>
          <Kolom label="Bulan">
            <select name="bulan" value={f.bulan} onChange={ubah} className={inputKelas}>
              <option value="">Semua bulan</option>
              {bulanList.map((b, i) => <option key={b} value={b}>{namaBulan[i]}</option>)}
            </select>
          </Kolom>
          <Kolom label="Dari tanggal">
            <input name="dari" type="date" value={f.dari} onChange={ubah} className={inputKelas} />
          </Kolom>
          <Kolom label="Sampai tanggal">
            <input name="sampai" type="date" value={f.sampai} onChange={ubah} className={inputKelas} />
          </Kolom>
          <Kolom label="Gedung">
            <select name="gedung" value={f.gedung} onChange={ubah} className={inputKelas}>
              <option value="">Semua gedung</option>
              {gedung.map((g) => <option key={g.id} value={g.nama}>{g.nama}</option>)}
            </select>
          </Kolom>
          <Kolom label="Ruangan">
            <select name="roomId" value={f.roomId} onChange={ubah} className={inputKelas}>
              <option value="">Semua ruangan</option>
              {ruangPilihan.map((r) => <option key={r.id} value={r.id}>{r.kode} - {r.nama}</option>)}
            </select>
          </Kolom>
          <Kolom label="Status">
            <select name="status" value={f.status} onChange={ubah} className={`${inputKelas} capitalize`}>
              <option value="">Semua status</option>
              {statusList.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Kolom>
        </div>

        {rentangSalah && (
          <p className="flex items-center gap-2 text-sm bg-red-100 text-red-700 rounded-xl px-4 py-2.5 mt-4">
            <Ikon nama="info" className="w-4 h-4 shrink-0" />
            Tanggal awal tidak boleh lebih besar dari tanggal akhir.
          </p>
        )}
      </section>

      {/* Ringkasan */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KartuStat label="Total booking" nilai={total} warna="bg-brand-navy" ikon="clipboard" />
        <KartuStat label="Disetujui" nilai={disetujui} warna="bg-green-500" ikon="check" />
        <KartuStat label="Menunggu" nilai={hitung('menunggu')} warna="bg-brand-lime" ikon="clock" />
        <KartuStat label="Tingkat persetujuan" nilai={`${tingkatSetuju}%`} warna="bg-brand-sky" ikon="chart" />
      </section>

      {/* Grafik donat dan ruangan terpopuler */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6">
          <KepalaKartu ikon="chart" judul="Komposisi Status" teks="Perbandingan status dari seluruh booking yang tersaring." />

          <div className="flex flex-wrap items-center justify-center gap-8">
            <div className="relative w-44 h-44">
              <svg viewBox="0 0 100 100" className="w-full h-full" role="img" aria-label="Grafik donat status booking">
                <circle cx="50" cy="50" r="40" fill="none" strokeWidth="14" style={{ stroke: 'var(--tema-es)' }} />
                {potongan.map(
                  (p) =>
                    p.n > 0 && (
                      <circle
                        key={p.s}
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        strokeWidth="14"
                        strokeDasharray={`${p.panjang} ${KELILING - p.panjang}`}
                        strokeDashoffset={-p.geser}
                        transform="rotate(-90 50 50)"
                        style={{ stroke: warnaDonat[p.s] }}
                      />
                    )
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-3xl font-bold text-brand-navy">{total}</p>
                <p className="text-xs text-gray-600">booking</p>
              </div>
            </div>

            <ul className="space-y-2.5 text-sm min-w-40">
              {potongan.map((p) => (
                <li key={p.s} className="flex items-center gap-3">
                  <span className={`w-3 h-3 rounded-full ${warnaTitik[p.s]}`} />
                  <span className="capitalize text-gray-700 flex-1">{p.s}</span>
                  <span className="font-semibold text-brand-navy">{p.n}</span>
                  <span className="text-xs text-gray-500 w-10 text-right">
                    {total ? Math.round((p.n / total) * 100) : 0}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6">
          <KepalaKartu ikon="door" judul="Ruangan Paling Sering Dipesan" teks="Delapan ruangan dengan booking terbanyak." />

          {perRuangan.length === 0 ? (
            <p className="text-sm text-gray-600 bg-brand-snow rounded-xl px-4 py-6 text-center">
              Belum ada data pada filter ini.
            </p>
          ) : (
            <div className="space-y-3">
              {perRuangan.map(({ room, jumlah }, i) => (
                <div key={room.id} className="flex items-center gap-3 text-sm">
                  <span className="w-6 h-6 rounded-full bg-brand-mist text-brand-navy text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="w-20 truncate font-semibold text-brand-navy" title={room.nama}>
                    {room.kode}
                  </span>
                  <div className="flex-1 bg-brand-mist rounded-full h-3 overflow-hidden">
                    <div
                      className="h-3 rounded-full bg-brand-navy transition-all"
                      style={{ width: `${(jumlah / maksRuangan) * 100}%` }}
                    />
                  </div>
                  <span className="w-6 text-right font-semibold text-brand-navy">{jumlah}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Grafik per bulan */}
      <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6">
        <KepalaKartu
          ikon="calendar"
          judul="Booking per Bulan"
          teks="Jumlah booking tiap bulan. Pilih tahun di filter agar tidak tercampur antar tahun."
        />
        <div className="overflow-x-auto">
          <div className="min-w-[480px] flex items-end justify-between gap-2 h-44">
            {perBulan.map((m) => (
              <div key={m.label} className="flex-1 flex flex-col items-center justify-end h-full">
                <span className="text-xs font-semibold text-brand-navy mb-1">{m.jumlah || ''}</span>
                <div
                  className="w-full max-w-9 rounded-t-lg bg-brand-sky transition-all hover:opacity-80"
                  style={{ height: `${(m.jumlah / maksBulan) * 100}%`, minHeight: m.jumlah ? '6px' : '3px', opacity: m.jumlah ? 1 : 0.25 }}
                />
                <span className="text-[11px] text-gray-600 mt-2">{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Detail booking */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold text-brand-navy">Detail Booking</h2>
        <span className="bg-brand-mist text-brand-navy text-xs font-semibold px-3 py-1 rounded-full">
          {hasil.length} data
        </span>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-brand-ice overflow-hidden">
        {hasil.length === 0 ? (
          <KeadaanKosong
            ikon="chart"
            judul="Tidak ada data yang sesuai"
            teks="Coba longgarkan filter untuk melihat booking lainnya."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-brand-mist text-left text-brand-navy">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Tanggal</th>
                  <th className="px-5 py-3.5 font-semibold">Jam</th>
                  <th className="px-5 py-3.5 font-semibold">Ruangan</th>
                  <th className="px-5 py-3.5 font-semibold">Pemesan</th>
                  <th className="px-5 py-3.5 font-semibold">Peserta</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-ice">
                {hasil.map((b) => (
                  <tr key={b.id} className="hover:bg-brand-snow transition">
                    <td className="px-5 py-3.5 whitespace-nowrap">{b.tanggal}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">{b.mulai} - {b.selesai}</td>
                    <td className="px-5 py-3.5 font-semibold text-brand-navy">{namaRuangan(b.roomId)}</td>
                    <td className="px-5 py-3.5">{b.nama}</td>
                    <td className="px-5 py-3.5">{b.peserta}</td>
                    <td className="px-5 py-3.5">
                      <Lencana status={statusEfektif(b)} />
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