import { useNavigate } from 'react-router-dom'

export default function UserDashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user'))

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-brand-navy text-white px-6 py-4 flex justify-between">
        <h1 className="font-bold text-xl">Halaman User</h1>
        <button onClick={handleLogout} className="bg-white text-brand-navy px-4 py-1 rounded">
          Logout
        </button>
      </nav>
      <main className="p-6">
        <h2 className="text-2xl font-semibold">Halo, {user.nama}</h2>
      </main>
    </div>
  )
}