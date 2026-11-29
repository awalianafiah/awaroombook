import { useState } from 'react'
import { getPengaturan, simpanPengaturan, resetPengaturan } from '../../utils/pengaturan'

const input = 'w-full border rounded px-3 py-2 text-sm bg-white'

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
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Pengaturan Sistem</h1>

      {pesan.teks && (
        <p className={`text-sm rounded px-3 py-2 ${pesan.error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {pesan.teks}
        </p>
      )}

      <section className="bg-white rounded-xl shadow p-6">
        <h2 className="font-semibold mb-4">Informasi Website</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm mb-1">Nama website</label>
            <input name="namaWebsite" value={form.namaWebsite} onChange={ubah} className={input} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Email kontak</label>
              <input name="kontakEmail" value={form.kontakEmail} onChange={ubah} className={input} />
            </div>
            <div>
              <label className="block text-sm mb-1">Telepon kontak</label>
              <input name="kontakTelepon" value={form.kontakTelepon} onChange={ubah} className={input} />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-xl shadow p-6">
        <h2 className="font-semibold mb-4">Ketentuan Booking</h2>

        <label className="flex items-start gap-3 mb-4">
          <input
            type="checkbox"
            name="autoApprove"
            checked={form.autoApprove}
            onChange={ubah}
            className="mt-1"
          />
          <span className="text-sm">
            <span className="font-semibold">Setujui otomatis</span>
            <br />
            <span className="text-gray-500">
              Booking langsung disetujui jika tidak bentrok, tanpa menunggu admin. Pengajuan
              yang sudah berstatus menunggu tidak ikut berubah.
            </span>
          </span>
        </label>

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm mb-1">Maksimal hari di muka</label>
            <input name="maksHariDiMuka" type="number" min="1" max="365" value={form.maksHariDiMuka} onChange={ubah} className={input} />
          </div>
          <div>
            <label className="block text-sm mb-1">Durasi maksimal (jam)</label>
            <input name="maksDurasiJam" type="number" min="1" max="12" value={form.maksDurasiJam} onChange={ubah} className={input} />
          </div>
          <div>
            <label className="block text-sm mb-1">Pengajuan minimal (jam sebelum mulai)</label>
            <input name="minJamSebelum" type="number" min="0" max="72" value={form.minJamSebelum} onChange={ubah} className={input} />
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-2">Isi 0 pada batas pengajuan jika tidak ingin dibatasi.</p>
      </section>

      <section className="bg-white rounded-xl shadow p-6">
        <h2 className="font-semibold mb-4">Notifikasi</h2>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="notifAktif" checked={form.notifAktif} onChange={ubah} className="mt-1" />
          <span className="text-sm">
            <span className="font-semibold">Aktifkan notifikasi pengguna</span>
            <br />
            <span className="text-gray-500">
              Jika dimatikan, notifikasi baru tidak dibuat. Notifikasi lama tetap tersimpan.
            </span>
          </span>
        </label>
      </section>

      <div className="flex gap-3">
        <button onClick={simpan} className="bg-brand-navy text-white px-6 py-2 rounded text-sm hover:opacity-90">
          Simpan Pengaturan
        </button>
        <button onClick={aturUlang} className="border px-6 py-2 rounded text-sm">
          Kembalikan ke bawaan
        </button>
      </div>
    </div>
  )
}