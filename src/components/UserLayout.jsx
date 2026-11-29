import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import Ikon from './Ikon'
import { jumlahBelumDibaca } from '../utils/notifications'

const menu = [
  { to: '/user', label: 'Overview', ikon: 'grid', end: true },
  { to: '/user/cari', label: 'Cari Ruangan', ikon: 'search' },
  { to: '/user/booking-saya', label: 'Booking Saya', ikon: 'clipboard' },
  { to: '/user/kalender', label: 'Kalender', ikon: 'calendar' },
  { to: '/user/notifikasi', label: 'Notifikasi', ikon: 'bell' },
  { to: '/user/profil', label: 'Profil', ikon: 'user' },
]

export default function UserLayout() {
  const navigate = useNavigate()
  const [buka, setBuka] = useState(false)
  const user = JSON.parse(localStorage.getItem('user'))
  const belumDibaca = jumlahBelumDibaca(user.email)

  const tutup = () => setBuka(false)

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm border transition ${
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
        style={{ background: 'linear-gradient(180deg, #3f86b0 0%, #2f7fb4 55%, #0d70b3 100%)' }}
        className={`${buka ? 'flex' : 'hidden'} md:flex flex-col gap-6 p-5 text-white md:w-64 md:shrink-0 md:sticky md:top-0 md:h-screen md:overflow-y-auto`}
      >
        <Link to="/" onClick={tutup} className="flex items-center gap-3 px-1">
          <span className="w-10 h-10 rounded-xl bg-brand-lime text-brand-navy flex items-center justify-center shrink-0">
            <Ikon nama="building" className="w-6 h-6" />
          </span>
          <span className="font-bold text-xl leading-tight">
            Awa<span className="text-brand-lime">RoomBook</span>
          </span>
        </Link>

        <nav className="flex flex-col gap-2">
          {menu.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} onClick={tutup} className={linkClass}>
              {({ isActive }) => (
                <>
                  <Ikon nama={m.ikon} />
                  <span>{m.label}</span>
                  {m.to === '/user/notifikasi' && belumDibaca > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                      {belumDibaca}
                    </span>
                  )}
                  {isActive && !(m.to === '/user/notifikasi' && belumDibaca > 0) && (
                    <span className="ml-auto w-2 h-2 rounded-full bg-brand-lime" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-white/15 flex flex-col gap-2">
          <Link
            to="/"
            onClick={tutup}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-blue-50 hover:bg-white/10"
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