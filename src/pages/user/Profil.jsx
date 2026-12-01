import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Ikon from '../../components/Ikon'
import Avatar from '../../components/Avatar'
import Lencana from '../../components/Lencana'
import { getUsers, updateUser, perbaruiProfil, gantiPassword } from '../../utils/auth'
import { kecilkanFoto } from '../../utils/foto'

const inputKelas =
  'w-full rounded-xl border border-brand-sky/40 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky/50'

const tombolUtama =
  'inline-flex items-center justify-center gap-2 bg-brand-navy text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition'

// Judul tiap kartu: ikon kecil, judul, dan deskripsi singkat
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

function Kolom({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

function KotakPesan({ pesan }) {
  if (!pesan.teks) return null
  return (
    <p
      className={`text-sm rounded-xl px-4 py-2.5 mt-4 ${
        pesan.error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-800'
      }`}
    >
      {pesan.teks}
    </p>
  )
}

export default function Profil() {
  const navigate = useNavigate()
  const inputFoto = useRef(null)
  const sesi = JSON.parse(localStorage.getItem('user'))
  const cariAkun = () => getUsers().find((u) => u.email === sesi.email)

  const [akun, setAkun] = useState(cariAkun)
  const [form, setForm] = useState({
    nama: akun.nama || '',
    prodi: akun.prodi || '',
    fakultas: akun.fakultas || '',
    telepon: akun.telepon || '',
  })
  const [pw, setPw] = useState({ lama: '', baru: '', konfirmasi: '' })
  const [tampilPw, setTampilPw] = useState(false)
  const [pesanFoto, setPesanFoto] = useState({ teks: '', error: false })
  const [pesanProfil, setPesanProfil] = useState({ teks: '', error: false })
  const [pesanPw, setPesanPw] = useState({ teks: '', error: false })

  const ubahForm = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const ubahPw = (e) => setPw({ ...pw, [e.target.name]: e.target.value })

  // ---------- Foto profil ----------
  const pilihFoto = async (e) => {
    const file = e.target.files[0]
    e.target.value = '' // supaya file yang sama bisa dipilih lagi
    if (!file) return

    const hasil = await kecilkanFoto(file)
    if (!hasil.ok) {
      setPesanFoto({ teks: hasil.pesan, error: true })
      return
    }
    try {
      updateUser(akun.email, { foto: hasil.data })
      setAkun(cariAkun())
      setPesanFoto({ teks: 'Foto profil berhasil diperbarui.', error: false })
    } catch {
      setPesanFoto({ teks: 'Penyimpanan browser penuh, foto tidak bisa disimpan.', error: true })
    }
  }

  const hapusFoto = () => {
    updateUser(akun.email, { foto: '' })
    setAkun(cariAkun())
    setPesanFoto({ teks: 'Foto profil dihapus.', error: false })
  }

  // ---------- Data pribadi ----------
  const simpanProfil = () => {
    const hasil = perbaruiProfil(akun.email, form)
    if (hasil.ok) setAkun(cariAkun())
    setPesanProfil({
      teks: hasil.ok ? 'Profil berhasil diperbarui.' : hasil.pesan,
      error: !hasil.ok,
    })
  }

  // ---------- Password ----------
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

  const jenisPw = tampilPw ? 'text' : 'password'

  const info = [
    { label: 'Alamat Email', nilai: akun.email, ikon: 'mail' },
    { label: 'NIM', nilai: akun.nim, ikon: 'idcard' },
    { label: 'Program Studi', nilai: akun.prodi, ikon: 'book' },
    { label: 'Fakultas', nilai: akun.fakultas, ikon: 'building' },
  ]

  return (
    <div className="space-y-6">
      {/* ---------- Kartu identitas ---------- */}
      <section className="bg-white rounded-3xl shadow-sm border border-brand-ice overflow-hidden">
        <div
          className="relative h-28 md:h-36 overflow-hidden"
          style={{ background: 'var(--grad-banner)' }}
        >
          <div className="absolute -right-10 -top-16 w-56 h-56 rounded-full bg-white/10" />
          <div className="absolute right-40 -bottom-24 w-44 h-44 rounded-full border-[14px] border-white/10" />
          <div className="hidden md:block absolute left-1/3 top-6 w-14 h-14 rotate-12 rounded-2xl bg-brand-lime/70" />
        </div>

        <div className="px-6 md:px-8 pb-6 flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 md:-mt-14">
          <Avatar nama={akun.nama} foto={akun.foto} className="w-24 h-24 md:w-28 md:h-28 text-3xl md:text-4xl" />

          <div className="flex-1 min-w-0 sm:pb-1">
            <h1 className="text-2xl md:text-3xl font-bold text-brand-navy truncate">{akun.nama}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-lime text-brand-navy">
                Pengguna
              </span>
              <Lencana status="disetujui">{akun.aktif ? 'Akun aktif' : 'Nonaktif'}</Lencana>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 sm:pb-1">
            <button type="button" onClick={() => inputFoto.current.click()} className={tombolUtama}>
              <Ikon nama="camera" className="w-4 h-4" />
              Ganti Foto
            </button>
            {akun.foto && (
              <button
                type="button"
                onClick={hapusFoto}
                className="inline-flex items-center gap-2 border border-red-300 text-red-600 text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-red-50 transition"
              >
                <Ikon nama="trash" className="w-4 h-4" />
                Hapus
              </button>
            )}
            <input
              ref={inputFoto}
              type="file"
              accept="image/*"
              onChange={pilihFoto}
              className="hidden"
            />
          </div>
        </div>

        {pesanFoto.teks && (
          <div className="px-6 md:px-8 pb-6 -mt-2">
            <KotakPesan pesan={pesanFoto} />
          </div>
        )}
      </section>

      {/* ---------- Informasi akun ---------- */}
      <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {info.map((d) => (
          <div
            key={d.label}
            className="flex items-center gap-4 rounded-2xl border border-brand-ice bg-white shadow-sm px-5 py-4 hover:shadow-md transition"
          >
            <span className="w-11 h-11 rounded-xl bg-brand-mist text-brand-navy flex items-center justify-center shrink-0">
              <Ikon nama={d.ikon} className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-gray-600">{d.label}</p>
              <p className="font-semibold text-brand-navy truncate">{d.nilai || '-'}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ---------- Form edit dan keamanan ---------- */}
      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <section className="lg:col-span-3 bg-white rounded-3xl shadow-sm border border-brand-ice p-6 md:p-8">
          <KepalaKartu ikon="edit" judul="Edit Profil" teks="Perbarui data pribadimu. Email dan NIM tidak bisa diubah." />

          <div className="grid sm:grid-cols-2 gap-4">
            <Kolom label="Nama lengkap">
              <input name="nama" value={form.nama} onChange={ubahForm} className={inputKelas} />
            </Kolom>
            <Kolom label="Nomor telepon">
              <input name="telepon" value={form.telepon} onChange={ubahForm} className={inputKelas} />
            </Kolom>
            <Kolom label="Program studi">
              <input name="prodi" value={form.prodi} onChange={ubahForm} className={inputKelas} />
            </Kolom>
            <Kolom label="Fakultas">
              <input name="fakultas" value={form.fakultas} onChange={ubahForm} className={inputKelas} />
            </Kolom>
          </div>

          <KotakPesan pesan={pesanProfil} />

          <button type="button" onClick={simpanProfil} className={`${tombolUtama} mt-5`}>
            <Ikon nama="check" className="w-4 h-4" />
            Simpan Perubahan
          </button>
        </section>

        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6 md:p-8">
            <KepalaKartu ikon="shield" judul="Keamanan Akun" teks="Ganti password secara berkala." />

            <div className="space-y-3">
              <Kolom label="Password lama">
                <input name="lama" type={jenisPw} value={pw.lama} onChange={ubahPw} className={inputKelas} />
              </Kolom>
              <Kolom label="Password baru">
                <input name="baru" type={jenisPw} value={pw.baru} onChange={ubahPw} className={inputKelas} />
              </Kolom>
              <Kolom label="Konfirmasi password baru">
                <input name="konfirmasi" type={jenisPw} value={pw.konfirmasi} onChange={ubahPw} className={inputKelas} />
              </Kolom>
            </div>

            <button
              type="button"
              onClick={() => setTampilPw(!tampilPw)}
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-brand-navy hover:underline"
            >
              <Ikon nama={tampilPw ? 'eyeoff' : 'eye'} className="w-4 h-4" />
              {tampilPw ? 'Sembunyikan password' : 'Tampilkan password'}
            </button>

            <KotakPesan pesan={pesanPw} />

            <button type="button" onClick={simpanPassword} className={`${tombolUtama} mt-5 w-full`}>
              <Ikon nama="lock" className="w-4 h-4" />
              Ganti Password
            </button>
          </section>

          <section className="bg-white rounded-3xl shadow-sm border border-brand-ice p-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-brand-navy">Keluar dari akun</h2>
              <p className="text-xs text-gray-600">Sesi login di browser ini akan diakhiri.</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow transition"
            >
              <Ikon nama="logout" className="w-4 h-4" />
              Logout
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}