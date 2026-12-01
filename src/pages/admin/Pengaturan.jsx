import { useState } from 'react'
import Ikon from '../../components/Ikon'
import HeaderHalaman from '../../components/HeaderHalaman'
import { getPengaturan, simpanPengaturan, resetPengaturan } from '../../utils/pengaturan'

const inputKelas =
  'w-full rounded-xl border border-brand-sky/40 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky/50'

// Sakelar geser. Di balik layar tetap kotak centang, jadi cara kerjanya sama
function Sakelar({ name, checked, onChange, judul, teks }) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-2xl border border-brand-ice bg-brand-snow px-5 py-4 cursor-pointer hover:bg-brand-mist transition">
      <span className="text-sm">
        <span className="block font-semibold text-brand-navy">{judul}</span>
        <span className="block text-gray-600 mt-0.5">{teks}</span>
      </span>
      <span className="relative shrink-0 mt-1">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />
        <span className="block w-11 h-6 rounded-full bg-gray-300 peer-checked:bg-brand-navy peer-focus-visible:ring-2 peer-focus-visible:ring-brand-sky transition" />
        <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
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

function Angka({ label, satuan, children }) {
  return (
    <div className="rounded-2xl border border-brand-ice bg-white p-4">
      <label className="block text-sm font-semibold text-brand-navy mb-2">{label}</label>
      {children}
      <p className="text-xs text-gray-500 mt-2">{satuan}</p>
    </div>
  )
}

export default function Pengaturan() {
  const [form, setForm] = useState(getPengaturan())
  const [pesan, setPesan] = useState({ teks: '', error: false })

  const ubah = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const simpan = () => {
    const hasil = simpanPengaturan(form)
    setPesan({
      teks: hasil.ok ? 'Pengaturan disimpan. Berlaku untuk booking berikutnya.' : hasil.pesan,
      error: !hasil.ok,
    })
  }

  const aturUlang = () => {
    if (!window.confirm('Kembalikan semua pengaturan ke bawaan?')) return
    resetPengaturan()
    setForm(getPengaturan())
    setPesan({ teks: 'Pengaturan dikembalikan ke bawaan.', error: false })
  }

  return (
    <div className="space-y-6">
      <HeaderHalaman
        judul="Pengaturan Sistem"
        deskripsi="Atur ketentuan booking dan notifikasi untuk seluruh pengguna."
        ikon="settings"
      />

      {pesan.teks && (
        <p
          className={`flex items-center gap-2 text-sm rounded-2xl px-4 py-3 ${
            pesan.error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-800'
          }`}
        >
          <Ikon nama={pesan.error ? 'info' : 'check'} className="w-4 h-4 shrink-0" />
          {pesan.teks}
        </p>
      )}

      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <section className="lg:col-span-3 bg-white rounded-3xl shadow-sm border border-brand-ice p-6 md:p-8">
          <KepalaKartu
            ikon="clipboard"
            judul="Ketentuan Booking"
            teks="Aturan yang berlaku saat pengguna mengajukan booking."
          />

          <Sakelar
            name="autoApprove"
            checked={form.autoApprove}
            onChange={ubah}
            judul="Setujui otomatis"
            teks="Booking langsung disetujui jika tidak bentrok, tanpa menunggu admin. Pengajuan yang sudah berstatus menunggu tidak ikut berubah."
          />

          <div className="grid sm:grid-cols-3 gap-4 mt-5">
            <Angka label="Maksimal hari di muka" satuan="hari (1 sampai 365)">
              <input name="maksHariDiMuka" type="number" min="1" max="365" value={form.maksHariDiMuka} onChange={ubah} className={inputKelas} />
            </Angka>
            <Angka label="Durasi maksimal" satuan="jam (1 sampai 12)">
              <input name="maksDurasiJam" type="number" min="1" max="12" value={form.maksDurasiJam} onChange={ubah} className={inputKelas} />
            </Angka>
            <Angka label="Pengajuan minimal" satuan="jam sebelum mulai (0 sampai 72)">
              <input name="minJamSebelum" type="number" min="0" max="72" value={form.minJamSebelum} onChange={ubah} className={inputKelas} />
            </Angka>
          </div>
          <p className="text-xs text-gray-600 mt-3">Isi 0 pada batas pengajuan jika tidak ingin dibatasi.</p>
        </section>

        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6 md:p-8">
            <KepalaKartu ikon="bell" judul="Notifikasi" teks="Pemberitahuan untuk pengguna." />
            <Sakelar
              name="notifAktif"
              checked={form.notifAktif}
              onChange={ubah}
              judul="Aktifkan notifikasi pengguna"
              teks="Jika dimatikan, notifikasi baru tidak dibuat. Notifikasi lama tetap tersimpan."
            />
          </section>

          <section className="rounded-3xl border border-brand-lime bg-brand-lime/30 p-6">
            <p className="flex items-center gap-2 font-bold text-brand-navy mb-1">
              <Ikon nama="info" className="w-4 h-4" />
              Catatan
            </p>
            <p className="text-sm text-gray-700">
              Perubahan baru berlaku untuk booking berikutnya. Booking yang sudah ada tidak diubah.
            </p>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={simpan}
          className="inline-flex items-center gap-2 bg-brand-navy text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:opacity-90 transition"
        >
          <Ikon nama="check" className="w-4 h-4" />
          Simpan Pengaturan
        </button>
        <button
          onClick={aturUlang}
          className="inline-flex items-center gap-2 border border-brand-navy text-brand-navy text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-brand-mist transition"
        >
          <Ikon nama="refresh" className="w-4 h-4" />
          Kembalikan ke bawaan
        </button>
      </div>
    </div>
  )
}