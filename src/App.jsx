import ManajemenJadwal from './pages/admin/ManajemenJadwal'
import Kalender from './components/Kalender'
import Laporan from './pages/admin/Laporan'
import Pengaturan from './pages/admin/Pengaturan'

import Notifikasi from './pages/user/Notifikasi'
import Profil from './pages/user/Profil'

import KelolaRuangan from './pages/admin/KelolaRuangan'
import KelolaGedung from './pages/admin/KelolaGedung'
import Pengguna from './pages/admin/Pengguna'

import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import RuanganPublik from './pages/RuanganPublik'
import ProtectedRoute from './components/ProtectedRoute'

import UserLayout from './components/UserLayout'
import Overview from './pages/user/Overview'
import CariRuangan from './pages/user/CariRuangan'
import DetailRuangan from './pages/user/DetailRuangan'
import BookingForm from './pages/user/BookingForm'
import BookingSaya from './pages/user/BookingSaya'

import AdminLayout from './components/AdminLayout'
import AdminOverview from './pages/admin/Overview'
import ManajemenBooking from './pages/admin/ManajemenBooking'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/ruangan/:id" element={<RuanganPublik />} />

      <Route
        path="/user"
        element={
          <ProtectedRoute role="user">
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Overview />} />
        <Route path="cari" element={<CariRuangan />} />
        <Route path="ruangan/:id" element={<DetailRuangan />} />
        <Route path="booking/:id" element={<BookingForm />} />
        <Route path="booking-saya" element={<BookingSaya />} />
        <Route path="notifikasi" element={<Notifikasi />} />
        <Route path="profil" element={<Profil />} />
        <Route path="kalender" element={<Kalender />} />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="ruangan" element={<KelolaRuangan />} />
        <Route path="gedung" element={<KelolaGedung />} />
        <Route path="pengguna" element={<Pengguna />} />
        <Route path="booking" element={<ManajemenBooking />} />
        <Route path="jadwal" element={<ManajemenJadwal />} />
        <Route path="kalender" element={<Kalender admin />} />
        <Route path="laporan" element={<Laporan />} />
        <Route path="pengaturan" element={<Pengaturan />} />
      </Route>
    </Routes>
  )
}