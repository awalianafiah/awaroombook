import { Navigate } from 'react-router-dom'
import { getUsers } from '../utils/auth'

export default function ProtectedRoute({ children, role }) {
  const user = JSON.parse(localStorage.getItem('user'))

  if (!user) return <Navigate to="/login" />

  const akun = getUsers().find((u) => u.email === user.email)
  if (!akun || !akun.aktif) {
    localStorage.removeItem('user')
    return <Navigate to="/login" />
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/user'} />
  }

  return children
}