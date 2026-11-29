import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { menuBeranda } from '../utils/beranda'

export default function Navbar() {
  const { pathname } = useLocation()
  const user = JSON.parse(localStorage.getItem('user'))
  const tujuan = user ? (user.role === 'admin' ? '/admin' : '/user') : '/login'
  const [aktif, setAktif] = useState('home')

  // Menu aktif mengikuti bagian yang sedang terlihat saat scroll
  useEffect(() => {
    if (pathname !== '/') return

    const ids = menuBeranda.map((m) => m.id)

    const hitung = () => {
      const garis = window.innerHeight * 0.4
      let terpilih = ids[0]

      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= garis) terpilih = id
      }

      // Mentok di dasar halaman: aktifkan menu terakhir
      const dasar = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (dasar) terpilih = ids[ids.length - 1]

      setAktif(terpilih)
    }

    hitung()
    window.addEventListener('scroll', hitung, { passive: true })
    window.addEventListener('resize', hitung)
    return () => {
      window.removeEventListener('scroll', hitung)
      window.removeEventListener('resize', hitung)
    }
  }, [pathname])

  const sedangAktif = pathname === '/' ? aktif : null

  const kelas = (id) =>
    `px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
      sedangAktif === id
        ? 'bg-brand-lime text-brand-navy font-semibold'
        : 'text-white hover:bg-white/10'
    }`

  return (
    <header className="sticky top-0 z-20 bg-brand-navy shadow">
      <div className="px-6 py-3 flex items-center justify-between">
        <Link to="/#home" className="font-bold text-xl text-white">
          Awa<span className="text-brand-lime">RoomBook</span>
        </Link>

        <nav className="hidden md:flex gap-1">
          {menuBeranda.map((m) => (
            <Link key={m.id} to={`/#${m.id}`} className={kelas(m.id)}>
              {m.label}
            </Link>
          ))}
        </nav>

        <Link
          to={tujuan}
          className="bg-brand-lime text-brand-navy font-semibold px-4 py-1.5 rounded"
        >
          {user ? 'Dashboard' : 'Login'}
        </Link>
      </div>

      <nav className="md:hidden flex gap-1 overflow-x-auto px-4 pb-3">
        {menuBeranda.map((m) => (
          <Link key={m.id} to={`/#${m.id}`} className={kelas(m.id)}>
            {m.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}