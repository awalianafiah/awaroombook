import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../utils/auth'

const fields = [
  { name: 'nama', label: 'Nama Lengkap', type: 'text' },
  { name: 'nim', label: 'NIM', type: 'text' },
  { name: 'prodi', label: 'Program Studi', type: 'text' },
  { name: 'fakultas', label: 'Fakultas', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'telepon', label: 'Nomor Telepon', type: 'tel' },
  { name: 'password', label: 'Password', type: 'password' },
  { name: 'konfirmasi', label: 'Konfirmasi Password', type: 'password' },
]

export default function Register() {
  const [form, setForm] = useState(
    Object.fromEntries(fields.map((f) => [f.name, '']))
  )
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = () => {
    if (fields.some((f) => !form[f.name].trim())) {
      setError('Semua data wajib diisi')
      return
    }
    if (form.password.length < 6) {
      setError('Password minimal 6 karakter')
      return
    }
    if (form.password !== form.konfirmasi) {
      setError('Konfirmasi password tidak sama')
      return
    }

    const { konfirmasi, ...data } = form
    const hasil = registerUser(data)
    if (!hasil.ok) {
      setError(hasil.pesan)
      return
    }
    alert('Registrasi berhasil, silakan login')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow w-full max-w-md">
        <h1 className="text-2xl font-bold text-brand-navy mb-6 text-center">
          Daftar Akun
        </h1>

        {fields.map((f) => (
          <div key={f.name} className="mb-3">
            <label className="block text-sm mb-1">{f.label}</label>
            <input
              name={f.name}
              type={f.type}
              value={form[f.name]}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        ))}

        {error && <p className="text-red-500 text-sm my-3">{error}</p>}

        <button
          onClick={handleSubmit}
          className="w-full bg-brand-navy text-white py-2 rounded mt-2 hover:opacity-90"
        >
          Daftar
        </button>

        <p className="text-sm text-center mt-4 text-gray-600">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-brand-navy font-semibold underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}