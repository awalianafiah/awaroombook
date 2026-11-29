import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Ikon from '../components/Ikon'
import { loginUser, getUsers, updateUser } from '../utils/auth'

const inputKelas =
  'w-full rounded-2xl border border-brand-sky/60 bg-white py-3.5 pl-12 pr-12 text-sm text-gray-800 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-sky'

const pola = {
  backgroundImage: 'radial-gradient(rgba(255,255,255,0.35) 1.6px, transparent 1.6px)',
  backgroundSize: '22px 22px',
}

// Kolom isian dengan ikon di kiri (dan tombol opsional di kanan)
function Field({ label, ikon, akhir, ...props }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-brand-navy mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-navy">
          <Ikon nama={ikon} />
        </span>
        <input {...props} className={inputKelas} />
        {akhir}
      </div>
    </div>
  )
}

export default function Login() {
  const [mode, setMode] = useState('masuk') // 'masuk' atau 'lupa'
  const [role, setRole] = useState('user')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passBaru, setPassBaru] = useState('')
  const [konfirmasi, setKonfirmasi] = useState('')
  const [tampil, setTampil] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [sesi, setSesi] = useState(JSON.parse(localStorage.getItem('user')))
  const navigate = useNavigate()

  const tujuan = sesi ? (sesi.role === 'admin' ? '/admin' : '/user') : '/'

  const keluar = () => {
    localStorage.removeItem('user')
    setSesi(null)
  }

  const gantiRole = (nilai) => {
    setRole(nilai)
    setError('')
    setInfo('')
  }

  const ganti = (tujuanMode) => {
    setMode(tujuanMode)
    setError('')
    setInfo('')
    setPassword('')
    setPassBaru('')
    setKonfirmasi('')
  }

  const handleLogin = () => {
    if (!email || !password) {
      setError('Email dan password wajib diisi')
      return
    }
    const hasil = loginUser(email, password, role)
    if (!hasil.ok) {
      setError(hasil.pesan)
      return
    }
    navigate(hasil.role === 'admin' ? '/admin' : '/user')
  }

  // Versi simulasi: tanpa verifikasi email. Versi sungguhan butuh backend.
  const handleReset = () => {
    if (!email || !passBaru || !konfirmasi) {
      setError('Semua kolom wajib diisi')
      return
    }
    if (passBaru.length < 6) {
      setError('Password baru minimal 6 karakter')
      return
    }
    if (passBaru !== konfirmasi) {
      setError('Konfirmasi password tidak sama')
      return
    }
    const akun = getUsers().find((u) => u.email === email && u.role === role)
    if (!akun) {
      setError('Email tidak terdaftar pada jenis akun ini')
      return
    }

    updateUser(email, { password: passBaru })
    ganti('masuk')
    setInfo('Password berhasil diganti. Silakan login dengan password baru.')
  }

  const kirim = (e) => {
    e.preventDefault()
    if (mode === 'masuk') handleLogin()
    else handleReset()
  }

  const tabKelas = (nilai) =>
    `flex-1 py-2 text-sm font-semibold rounded-xl transition ${
      role === nilai ? 'bg-brand-navy text-white shadow-sm' : 'text-gray-600 hover:text-brand-navy'
    }`

  const tombolMata = (
    <button
      type="button"
      onClick={() => setTampil(!tampil)}
      aria-label={tampil ? 'Sembunyikan password' : 'Tampilkan password'}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-navy"
    >
      <Ikon nama={tampil ? 'eyeoff' : 'eye'} />
    </button>
  )

  const jenisPassword = tampil ? 'text' : 'password'

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-brand-snow">
      {/* ---------- PANEL KIRI ---------- */}
      <aside
        className="relative overflow-hidden text-white flex flex-col items-center justify-center text-center px-8 pt-24 pb-12 md:py-0 md:min-h-screen"
        style={{ background: 'linear-gradient(165deg, #1d6fa7 0%, #418cbb 60%, #237db9 100%)' }}
      >
        <div className="absolute -top-24 -left-20 w-72 h-72 rounded-full bg-brand-sky/20" />
        <div className="absolute -bottom-28 -right-16 w-80 h-80 rounded-full border-[22px] border-brand-sky/15" />
        <div className="hidden md:block absolute top-1/4 right-10 w-16 h-16 rotate-12 rounded-2xl bg-brand-lime/80" />
        <div className="hidden md:block absolute bottom-24 left-10 w-36 h-36 opacity-60" style={pola} />

        <Link
          to="/"
          className="absolute top-6 left-6 flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold hover:bg-white/20 transition"
        >
          <Ikon nama="arrowleft" />
          Kembali
        </Link>

        <div className="relative max-w-sm">
          <span className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-brand-lime text-brand-navy flex items-center justify-center shadow-lg">
            <Ikon nama="building" className="w-9 h-9" />
          </span>

          <p className="text-lg text-blue-100">Selamat datang di</p>
          <h1 className="text-3xl md:text-4xl font-bold">
            Awa<span className="text-brand-lime">RoomBook</span>
          </h1>

          <p className="hidden md:block mt-4 text-blue-100 leading-relaxed">
            Cari ruangan, lihat jadwal, dan pesan ruangan kelas kampus dari satu tempat.
          </p>

          <ul className="hidden md:flex flex-col gap-3 mt-8 text-left text-sm">
            {[
              'Cek ketersediaan ruangan',
              'Lihat jadwal penggunaan ruangan',
              'Booking tanpa keliling gedung',
            ].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-brand-lime text-brand-navy flex items-center justify-center shrink-0">
                  <Ikon nama="check" className="w-4 h-4" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* ---------- PANEL KANAN ---------- */}
      <main className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-lg border border-brand-ice p-8 md:p-10">
          <h2 className="text-3xl font-bold text-center text-brand-navy">
            {mode === 'masuk' ? 'Login.' : 'Reset Password.'}
          </h2>
          <p className="text-center text-sm text-gray-700 mt-2 mb-6">
            {mode === 'masuk'
              ? role === 'admin'
                ? 'Silakan masuk dengan akun admin'
                : 'Silakan masuk dengan akun Anda'
              : 'Masukkan email akun dan password baru'}
          </p>

          {sesi && mode === 'masuk' && (
            <div className="bg-brand-sky/20 rounded-2xl px-4 py-3 mb-5 text-sm text-brand-navy">
              <p>
                Kamu sudah login sebagai <b>{sesi.nama}</b>.
              </p>
              <div className="flex gap-4 mt-1">
                <Link to={tujuan} className="font-semibold underline">
                  Ke Dashboard
                </Link>
                <button type="button" onClick={keluar} className="font-semibold underline">
                  Logout
                </button>
              </div>
            </div>
          )}

          <div className="flex bg-brand-mist p-1 rounded-2xl mb-6">
            <button type="button" onClick={() => gantiRole('user')} className={tabKelas('user')}>
              Pengguna
            </button>
            <button type="button" onClick={() => gantiRole('admin')} className={tabKelas('admin')}>
              Admin
            </button>
          </div>

          <form onSubmit={kirim}>
            <Field
              label="Email"
              ikon="mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan Email"
            />

            {mode === 'masuk' ? (
              <Field
                label="Password"
                ikon="lock"
                type={jenisPassword}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan Password"
                akhir={tombolMata}
              />
            ) : (
              <>
                <Field
                  label="Password baru"
                  ikon="lock"
                  type={jenisPassword}
                  value={passBaru}
                  onChange={(e) => setPassBaru(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  akhir={tombolMata}
                />
                <Field
                  label="Konfirmasi password baru"
                  ikon="lock"
                  type={jenisPassword}
                  value={konfirmasi}
                  onChange={(e) => setKonfirmasi(e.target.value)}
                  placeholder="Ulangi password baru"
                />
              </>
            )}

            {error && (
              <p className="text-sm bg-red-100 text-red-700 rounded-xl px-4 py-2.5 mb-4">{error}</p>
            )}
            {info && (
              <p className="text-sm bg-green-100 text-green-800 rounded-xl px-4 py-2.5 mb-4">{info}</p>
            )}

            <button
              type="submit"
              className="w-full bg-brand-navy text-white font-semibold py-3.5 rounded-2xl shadow hover:opacity-90 transition"
            >
              {mode === 'masuk' ? (role === 'admin' ? 'Masuk sebagai Admin' : 'Masuk') : 'Simpan Password Baru'}
            </button>
          </form>

          {mode === 'masuk' && role === 'user' && (
            <div className="mt-6 rounded-2xl border-2 border-brand-sky bg-brand-lime/40 px-4 py-4 text-center text-sm text-gray-800">
              Belum punya akun?{' '}
              <Link to="/register" className="font-bold text-brand-navy underline">
                Buat akun
              </Link>
            </div>
          )}

          <div className="mt-4 text-center text-sm">
            {mode === 'masuk' ? (
              <button type="button" onClick={() => ganti('lupa')} className="font-bold text-brand-navy hover:underline">
                Lupa Password?
              </button>
            ) : (
              <button type="button" onClick={() => ganti('masuk')} className="font-bold text-brand-navy hover:underline">
                ← Kembali ke Login
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}