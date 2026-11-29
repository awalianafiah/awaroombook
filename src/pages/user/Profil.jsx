import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUsers, perbaruiProfil, gantiPassword } from '../../utils/auth'

const input = 'w-full border rounded px-3 py-2 text-sm bg-white'
const readonly = 'w-full border rounded px-3 py-2 text-sm bg-gray-100 text-gray-600'

export default function Profil() {
  const navigate = useNavigate()
  const sesi = JSON.parse(localStorage.getItem('user'))
  const akun = getUsers().find((u) => u.email === sesi.email)

  const [form, setForm] = useState({
    nama: akun.nama || '',
    prodi: akun.prodi || '',
    fakultas: akun.fakultas || '',
    telepon: akun.telepon || '',
  })
  const [pw, setPw] = useState({ lama: '', baru: '', konfirmasi: '' })
  const [pesanProfil, setPesanProfil] = useState({ teks: '', error: false })
  const [pesanPw, setPesanPw] = useState({ teks: '', error: false })

  const ubahForm = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const ubahPw = (e) => setPw({ ...pw, [e.target.name]: e.target.value })

  const simpanProfil = () => {
    const hasil = perbaruiProfil(akun.email, form)
    setPesanProfil({
      teks: hasil.ok ? 'Profil berhasil diperbarui.' : hasil.pesan,
      error: !hasil.ok,
    })
  }

  const simpanPassword = () => {
    if (!pw.lama || !pw.baru || !pw.konfirmasi) {
      setPesanPw({ teks: 'Semua kolom password wajib diisi', error: true })
      return
    }
    if (pw.baru !== pw.konfirmasi) {
      setPesanPw({ teks: 'Konfirmasi password baru tidak sama', error: true })
      return
    }
    const hasil = gantiPassword(akun.email, pw.lama, pw.baru)
    if (hasil.ok) setPw({ lama: '', baru: '', konfirmasi: '' })
    setPesanPw({
      teks: hasil.ok ? 'Password berhasil diganti.' : hasil.pesan,
      error: !hasil.ok,
    })
  }

  const logout = () => {
    localStorage.removeItem('user')
    navigate('/login')
  }

  const kotakPesan = (p) =>
    p.teks && (
      <p className={`text-sm rounded px-3 py-2 mt-3 ${p.error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
        {p.teks}
      </p>
    )

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-brand-navy">Profil Saya</h1>

      <section className="bg-white rounded-xl shadow p-6">
        <h2 className="font-semibold mb-4">Data Pribadi</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input value={akun.email} readOnly className={readonly} />
          </div>
          <div>
            <label className="block text-sm mb-1">NIM</label>
            <input value={akun.nim || '-'} readOnly className={readonly} />
          </div>
          <div>
            <label className="block text-sm mb-1">Nama lengkap</label>
            <input name="nama" value={form.nama} onChange={ubahForm} className={input} />
          </div>
          <div>
            <label className="block text-sm mb-1">Nomor telepon</label>
            <input name="telepon" value={form.telepon} onChange={ubahForm} className={input} />
          </div>
          <div>
            <label className="block text-sm mb-1">Program studi</label>
            <input name="prodi" value={form.prodi} onChange={ubahForm} className={input} />
          </div>
          <div>
            <label className="block text-sm mb-1">Fakultas</label>
            <input name="fakultas" value={form.fakultas} onChange={ubahForm} className={input} />
          </div>
        </div>
        {kotakPesan(pesanProfil)}
        <button onClick={simpanProfil} className="mt-4 bg-brand-navy text-white px-5 py-2 rounded text-sm hover:opacity-90">
          Simpan Perubahan
        </button>
      </section>

      <section className="bg-white rounded-xl shadow p-6">
        <h2 className="font-semibold mb-4">Ganti Password</h2>
        <div className="space-y-3 max-w-sm">
          <div>
            <label className="block text-sm mb-1">Password lama</label>
            <input name="lama" type="password" value={pw.lama} onChange={ubahPw} className={input} />
          </div>
          <div>
            <label className="block text-sm mb-1">Password baru</label>
            <input name="baru" type="password" value={pw.baru} onChange={ubahPw} className={input} />
          </div>
          <div>
            <label className="block text-sm mb-1">Konfirmasi password baru</label>
            <input name="konfirmasi" type="password" value={pw.konfirmasi} onChange={ubahPw} className={input} />
          </div>
        </div>
        {kotakPesan(pesanPw)}
        <button onClick={simpanPassword} className="mt-4 bg-brand-navy text-white px-5 py-2 rounded text-sm hover:opacity-90">
          Ganti Password
        </button>
      </section>

      <button onClick={logout} className="border border-red-600 text-red-600 px-5 py-2 rounded text-sm">
        Logout
      </button>
    </div>
  )
}