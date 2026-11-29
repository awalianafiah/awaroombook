import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import RoomCard from '../components/RoomCard'
import JadwalHarian from '../components/JadwalHarian'
import { getRooms } from '../utils/rooms'
import { getPengaturan } from '../utils/pengaturan'

const pola = {
  backgroundImage: 'radial-gradient(#75b7de 1.6px, transparent 1.6px)',
  backgroundSize: '22px 22px',
}

// Latar tiap bagian. Bagian atasnya memakai warna bagian sebelumnya,
// lalu memudar ke warna sendiri, jadi perbatasannya tidak terlihat tajam.
const latar = {
  home: { background: 'linear-gradient(180deg, #cfe5f3 0%, #e4f0f8 45%, #f4f7fa 100%)' },
  ruangan: { background: '#f4f7fa' },
  jadwal: { background: 'linear-gradient(180deg, #f4f7fa 0, #eaf4fa 140px, #eaf4fa 100%)' },
  tentang: { background: 'linear-gradient(180deg, #eaf4fa 0, #f4f7fa 140px, #f4f7fa 100%)' },
  panduan: { background: 'linear-gradient(180deg, #f4f7fa 0, #e8f2f9 100%)' },
}

const hiasan = {
  home: (
    <>
      <div className="absolute -top-24 -right-20 w-80 h-80 rounded-full bg-brand-sky/30" />
      <div className="absolute top-72 -left-16 w-56 h-56 rounded-full border-[18px] border-brand-sky/25" />
      <div className="hidden md:block absolute top-40 left-[10%] w-20 h-20 rounded-full bg-brand-lime" />
      <div className="hidden md:block absolute top-72 right-[10%] w-16 h-16 rotate-12 rounded-2xl bg-brand-lime" />
      <div className="hidden md:block absolute top-24 left-[44%] w-40 h-40 opacity-60" style={pola} />
    </>
  ),
  ruangan: (
    <>
      <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-brand-sky/15" />
      <div className="hidden md:block absolute top-10 left-6 w-32 h-32 opacity-40" style={pola} />
    </>
  ),
  jadwal: (
    <>
      <div className="absolute -bottom-24 -right-20 w-96 h-96 rounded-full bg-brand-lime/60 blur-3xl" />
      <div className="absolute -top-16 -left-16 w-60 h-60 rounded-full bg-brand-sky/20" />
    </>
  ),
  tentang: (
    <>
      <div className="absolute -top-20 -left-16 w-72 h-72 rounded-full bg-brand-sky/25" />
      <div className="absolute -bottom-20 -right-16 w-72 h-72 rounded-full bg-brand-lime/70" />
      <div className="hidden md:block absolute top-1/3 right-[8%] w-28 h-28 rounded-full border-[14px] border-brand-sky/30" />
      <div className="hidden md:block absolute bottom-24 left-[8%] w-14 h-14 rotate-12 rounded-xl bg-brand-lime" />
    </>
  ),
  panduan: (
    <>
      <div className="absolute top-20 -right-16 w-60 h-60 rounded-full bg-brand-sky/20" />
      <div className="hidden md:block absolute top-32 left-[6%] w-16 h-16 rounded-full bg-brand-lime" />
      <div className="hidden md:block absolute bottom-20 right-[10%] w-32 h-32 opacity-40" style={pola} />
    </>
  ),
}

const fitur = [
  {
    judul: 'Cari ruangan',
    teks: 'Temukan ruangan berdasarkan gedung, kapasitas, dan fasilitas.',
    to: '/#ruangan',
    aksi: 'Lihat ruangan',
    ikon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
      </>
    ),
  },
  {
    judul: 'Cek jadwal',
    teks: 'Lihat jam terpakai dan waktu kosong tiap ruangan.',
    to: '/#jadwal',
    aksi: 'Lihat jadwal',
    ikon: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </>
    ),
  },
  {
    judul: 'Booking online',
    teks: 'Ajukan peminjaman ruangan tanpa harus datang langsung.',
    to: '/login',
    aksi: 'Mulai booking',
    ikon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12l3 3 5-6" />
      </>
    ),
  },
]

const langkah = [
  {
    judul: 'Cari Ruangan yang Dibutuhkan',
    teks: 'Buka halaman daftar ruangan yang tersedia. Gunakan fitur pencarian untuk menemukan ruangan berdasarkan nama atau lokasi. Kamu juga dapat menggunakan filter gedung dan kapasitas agar mendapatkan ruangan yang sesuai dengan kebutuhan.',
  },
  {
    judul: 'Periksa Informasi dan Jadwal Ruangan',
    teks: 'Pilih ruangan yang diinginkan untuk melihat informasi lebih lengkap, seperti lokasi gedung, kapasitas, dan fasilitas. Periksa jadwal penggunaan untuk memastikan waktu yang dipilih masih tersedia dan tidak berbenturan dengan jadwal lain.',
  },
  {
    judul: 'Login atau Buat Akun',
    teks: 'Masuk ke akun RoomBook menggunakan email dan password yang telah terdaftar. Jika belum memiliki akun, lakukan registrasi terlebih dahulu agar dapat mengakses fitur pemesanan ruangan.',
  },
  {
    judul: 'Isi Formulir Booking',
    teks: 'Pilih ruangan yang ingin dipesan, kemudian lengkapi formulir booking dengan tanggal penggunaan, waktu mulai dan selesai, serta keperluan peminjaman ruangan. Pastikan seluruh informasi sudah benar sebelum mengirimkan permintaan.',
  },
  {
    judul: 'Periksa Status Pemesanan',
    teks: 'Buka menu riwayat booking untuk memantau perkembangan pemesanan. Periksa status permintaan apakah masih menunggu konfirmasi, telah disetujui, atau ditolak oleh admin. Pastikan pemesanan telah mendapatkan konfirmasi sebelum menggunakan ruangan.',
  },
]

// Satu bagian dari halaman panjang: punya id (untuk menu), latar, dan hiasan sendiri
function Bagian({ id, children, className = '' }) {
  return (
    <section id={id} style={latar[id]} className="relative overflow-hidden scroll-mt-28">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {hiasan[id]}
      </div>
      <div className={`relative max-w-5xl mx-auto px-6 ${className}`}>{children}</div>
    </section>
  )
}

// Isi muncul perlahan saat mulai terlihat di layar
function Muncul({ children, className = '' }) {
  const ref = useRef(null)
  const [terlihat, setTerlihat] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setTerlihat(true)
      return
    }
    const pengamat = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTerlihat(true)
          pengamat.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    )
    pengamat.observe(el)
    return () => pengamat.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`${className} transition-all duration-700 ease-out motion-reduce:transition-none ${
        terlihat ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      {children}
    </div>
  )
}

function Judul({ children, sub }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl md:text-3xl font-bold text-brand-navy">{children}</h2>
      <div className="mt-2 flex gap-1">
        <span className="h-1.5 w-10 rounded-full bg-brand-sky" />
        <span className="h-1.5 w-4 rounded-full bg-brand-lime" />
      </div>
      {sub && <p className="mt-3 text-sm text-gray-700 max-w-2xl">{sub}</p>}
    </div>
  )
}

export default function Home() {
  const rooms = getRooms()
  const peng = getPengaturan()
  const { hash, key } = useLocation()

  const [cari, setCari] = useState('')
  const [status, setStatus] = useState('semua')

  // Saat alamat berisi #bagian (dari menu, tombol, atau halaman lain), gulir ke bagian itu
  useEffect(() => {
    const id = hash.replace('#', '')
    if (!id) return
    const tunda = setTimeout(() => {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView()
    }, 50)
    return () => clearTimeout(tunda)
  }, [hash, key])

  const totalGedung = new Set(rooms.map((r) => r.gedung)).size
  const totalTersedia = rooms.filter((r) => r.status === 'tersedia').length
  const totalFasilitas = new Set(rooms.flatMap((r) => r.fasilitas)).size

  const hasil = rooms.filter((r) => {
    const cocokNama = (r.nama + r.gedung).toLowerCase().includes(cari.toLowerCase())
    const cocokStatus = status === 'semua' || r.status === status
    return cocokNama && cocokStatus
  })

  const stats = [
    { label: 'Total Ruangan', nilai: rooms.length },
    { label: 'Total Gedung', nilai: totalGedung },
    { label: 'Ruangan Tersedia', nilai: totalTersedia },
    { label: 'Total Fasilitas', nilai: totalFasilitas },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-brand-snow">
      <Navbar />

      <main className="flex-1">
        {/* ---------- HOME ---------- */}
        <Bagian id="home" className="pt-20 pb-16">
          <Muncul className="text-center">
            <h1 className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
              Booking Ruangan Kampus, Tanpa Keliling Gedung
            </h1>
            <p className="max-w-xl mx-auto mb-8 text-gray-700">
              Cek ketersediaan, lihat jadwal, dan pesan ruangan kelas dari satu tempat.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link
                to="/#ruangan"
                className="bg-brand-navy text-white font-semibold px-6 py-2.5 rounded-full shadow-sm hover:opacity-90 transition"
              >
                Cari Ruangan
              </Link>
              <Link
                to="/#jadwal"
                className="bg-brand-lime text-brand-navy font-semibold px-6 py-2.5 rounded-full shadow-sm hover:opacity-90 transition"
              >
                Lihat Jadwal
              </Link>
            </div>
          </Muncul>

          <Muncul className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-white rounded-2xl shadow-sm p-5 text-center border border-brand-ice">
                <p className="text-3xl font-bold text-brand-navy">{s.nilai}</p>
                <p className="text-sm text-gray-600">{s.label}</p>
              </div>
            ))}
          </Muncul>

          <Muncul className="mt-10 grid md:grid-cols-3 gap-5">
            {fitur.map((f) => (
              <div key={f.judul} className="bg-white rounded-2xl shadow-sm p-6 border border-brand-ice hover:shadow-md transition">
                <div className="w-11 h-11 rounded-xl bg-brand-lime text-brand-navy flex items-center justify-center mb-4">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {f.ikon}
                  </svg>
                </div>
                <h3 className="font-bold text-brand-navy text-lg mb-2">{f.judul}</h3>
                <p className="text-sm mb-4 text-gray-700">{f.teks}</p>
                <Link to={f.to} className="text-sm font-semibold text-brand-navy underline">
                  {f.aksi}
                </Link>
              </div>
            ))}
          </Muncul>
        </Bagian>

        {/* ---------- DAFTAR RUANGAN ---------- */}
        <Bagian id="ruangan" className="py-16">
          <Muncul>
            <Judul sub="Temukan ruangan yang sesuai dengan kebutuhanmu.">Daftar Ruangan</Judul>

            <div className="bg-white rounded-2xl shadow-sm p-3 flex flex-col md:flex-row gap-3 mb-6 border border-brand-ice">
              <input
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama ruangan atau gedung..."
                className="flex-1 border border-brand-sky/50 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="border border-brand-sky/50 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-sky"
              >
                <option value="semua">Semua status</option>
                <option value="tersedia">Tersedia</option>
                <option value="digunakan">Sedang digunakan</option>
              </select>
            </div>

            {hasil.length === 0 ? (
              <p className="text-center text-gray-600 py-10">Ruangan tidak ditemukan.</p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {hasil.map((r) => (
                  <RoomCard key={r.id} room={r} to={`/ruangan/${r.id}`} />
                ))}
              </div>
            )}
          </Muncul>
        </Bagian>

        {/* ---------- JADWAL RUANGAN ---------- */}
        <Bagian id="jadwal" className="py-16">
          <Muncul>
            <Judul sub="Pilih tanggal untuk melihat jam yang sudah terpakai dan waktu yang masih kosong.">
              Jadwal Ruangan
            </Judul>
            <JadwalHarian />
          </Muncul>
        </Bagian>

        {/* ---------- TENTANG KAMI ---------- */}
        <Bagian id="tentang" className="py-16">
          <Muncul>
            <Judul>Tentang AwaRoomBook</Judul>

            <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 border-l-4 border-brand-sky">
              <p className="text-gray-700 text-justify leading-relaxed">
                RoomBook hadir untuk memudahkan mahasiswa dalam mencari dan memesan ruangan kelas di
                lingkungan kampus tanpa harus berpindah dari satu gedung ke gedung lainnya hanya untuk
                menemukan ruangan kosong. Melalui satu platform, mahasiswa dapat melihat informasi
                ketersediaan ruangan, memeriksa jadwal penggunaan, mencari ruangan berdasarkan gedung
                dan kapasitas, hingga melakukan pemesanan secara online. Dengan RoomBook, proses pencarian
                ruangan menjadi lebih praktis, cepat, dan terorganisir sehingga mahasiswa dapat lebih fokus
                pada kegiatan akademik maupun aktivitas lainnya.
              </p>

              <div className="flex flex-wrap gap-2 mt-5">
                <span className="bg-brand-sky/30 text-brand-navy text-sm font-semibold px-4 py-1.5 rounded-full">
                  Praktis
                </span>
                <span className="bg-brand-lime text-brand-navy text-sm font-semibold px-4 py-1.5 rounded-full">
                  Cepat
                </span>
                <span className="bg-brand-sky/30 text-brand-navy text-sm font-semibold px-4 py-1.5 rounded-full">
                  Terorganisir
                </span>
              </div>
            </div>
          </Muncul>
        </Bagian>

        {/* ---------- PANDUAN ---------- */}
        <Bagian id="panduan" className="py-16">
          <Muncul>
            <Judul>Panduan Penggunaan</Judul>
            <p className="-mt-3 mb-8 text-justify leading-relaxed text-gray-700 max-w-2xl">
              Ikuti langkah-langkah berikut untuk mencari dan memesan ruangan kelas dengan mudah
              melalui RoomBook.
            </p>

            <div className="space-y-4">
              {langkah.map((l, i) => {
                const biru = i % 2 === 0
                return (
                  <div
                    key={l.judul}
                    className={`bg-white rounded-2xl shadow-sm p-5 flex gap-4 items-start border-l-4 ${
                      biru ? 'border-brand-navy' : 'border-brand-lime'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold shrink-0 ${
                        biru ? 'bg-brand-navy text-white' : 'bg-brand-lime text-brand-navy'
                      }`}
                    >
                      {i + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-brand-navy mb-1">{l.judul}</h3>
                      <p className="text-gray-700 text-justify leading-relaxed">{l.teks}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Muncul>
        </Bagian>
      </main>

      <footer className="bg-brand-navy text-blue-100 text-center text-sm py-6">
        <p>
          © 2026 {peng.namaWebsite}.{' '}
          <Link to="/login" className="underline text-brand-lime">Masuk</Link>
        </p>
        {(peng.kontakEmail || peng.kontakTelepon) && (
          <p className="mt-1">
            Kontak: {[peng.kontakEmail, peng.kontakTelepon].filter(Boolean).join(' • ')}
          </p>
        )}
      </footer>
    </div>
  )
}