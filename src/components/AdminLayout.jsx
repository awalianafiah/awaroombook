import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import Ikon from './Ikon'

const menu = [
  { to: '/admin', label: 'Overview', ikon: 'grid', end: true },
  { to: '/admin/booking', label: 'Manajemen Booking', ikon: 'clipboard' },
  { to: '/admin/jadwal', label: 'Manajemen Jadwal', ikon: 'clock' },
  { to: '/admin/kalender', label: 'Kalender', ikon: 'calendar' },
  { to: '/admin/ruangan', label: 'Kelola Ruangan', ikon: 'door' },
  { to: '/admin/gedung', label: 'Kelola Gedung', ikon: 'building' },
  { to: '/admin/pengguna', label: 'Pengguna', ikon: 'users' },
  { to: '/admin/laporan', label: 'Laporan', ikon: 'chart' },
  { to: '/admin/pengaturan', label: 'Pengaturan', ikon: 'settings' },
]

export default function AdminLayout() {
  const navigate = useNavigate()
  const [buka, setBuka] = useState(false)

  const tutup = () => setBuka(false)

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm border transition ${
      isActive
        ? 'bg-white/10 border-brand-lime text-white font-semibold'
        : 'border-transparent text-blue-50 hover:bg-white/10'
    }`

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-brand-snow">
      {/* Bilah atas khusus HP */}
      <div className="md:hidden sticky top-0 z-20 bg-brand-navy text-white flex items-center justify-between px-4 py-3">
        <Link to="/" className="font-bold text-lg">
          Awa<span className="text-brand-lime">RoomBook</span>
        </Link>
        <button
          onClick={() => setBuka(!buka)}
          aria-label="Buka atau tutup menu"
          className="p-2 rounded-lg hover:bg-white/10"
        >
          <Ikon nama={buka ? 'close' : 'menu'} className="w-6 h-6" />
        </button>
      </div>

      <aside
        style={{ background: 'linear-gradient(180deg, #3f86b0 0%, #1e3f55 55%, #142c3c 100%)' }}
        className={`${buka ? 'flex' : 'hidden'} md:flex flex-col gap-6 p-5 text-white md:w-64 md:shrink-0 md:sticky md:top-0 md:h-screen md:overflow-y-auto`}
      >
        <Link to="/" onClick={tutup} className="flex items-center gap-3 px-1">
          <span className="w-10 h-10 rounded-xl bg-brand-lime text-brand-navy flex items-center justify-center shrink-0">
            <Ikon nama="building" className="w-6 h-6" />
          </span>
          <span>
            <span className="block font-bold text-xl leading-tight">
              Awa<span className="text-brand-lime">RoomBook</span>
            </span>
            <span className="block text-xs text-blue-100">Panel Admin</span>
          </span>
        </Link>

        <nav className="flex flex-col gap-1.5">
          {menu.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} onClick={tutup} className={linkClass}>
              {({ isActive }) => (
                <>
                  <Ikon nama={m.ikon} />
                  <span>{m.label}</span>
                  {isActive && <span className="ml-auto w-2 h-2 rounded-full bg-brand-lime" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-white/15 flex flex-col gap-2">
          <Link
            to="/"
            onClick={tutup}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-blue-50 hover:bg-white/10"
          >
            <Ikon nama="home" />
            <span>Beranda</span>
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-700 shadow"
          >
            <Ikon nama="logout" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-5 md:p-10">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}