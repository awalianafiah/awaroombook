import { seedUsers } from '../data/users'

const KEY_USERS = 'awa_users'
const KEY_SESSION = 'user'

function baca() {
  try {
    return JSON.parse(localStorage.getItem(KEY_USERS)) || []
  } catch {
    return []
  }
}

function simpan(list) {
  localStorage.setItem(KEY_USERS, JSON.stringify(list))
}

export function getUsers() {
  const saved = baca()
  const ada = new Set(saved.map((u) => u.email))
  const belum = seedUsers.filter((u) => !ada.has(u.email))
  if (belum.length === 0) return saved

  const gabung = [...belum, ...saved]
  simpan(gabung)
  return gabung
}

export function registerUser(data) {
  const users = getUsers()
  if (users.some((u) => u.email === data.email)) {
    return { ok: false, pesan: 'Email sudah terdaftar' }
  }
  if (users.some((u) => u.nim && u.nim === data.nim)) {
    return { ok: false, pesan: 'NIM sudah terdaftar' }
  }
  simpan([...users, { ...data, role: 'user', aktif: true }])
  return { ok: true }
}

export function loginUser(email, password, role) {
  const akun = getUsers().find(
    (u) => u.email === email && u.password === password && u.role === role
  )
  if (!akun) return { ok: false, pesan: 'Email, password, atau jenis akun salah' }
  if (!akun.aktif) return { ok: false, pesan: 'Akun dinonaktifkan' }

  localStorage.setItem(
    KEY_SESSION,
    JSON.stringify({ email: akun.email, nama: akun.nama, role: akun.role })
  )
  return { ok: true, role: akun.role }
}

export function updateUser(email, data) {
  const list = getUsers().map((u) => (u.email === email ? { ...u, ...data } : u))
  simpan(list)
  return { ok: true }
}

export function setAktifUser(email, aktif) {
  return updateUser(email, { aktif })
}

export function perbaruiProfil(email, data) {
  if (!data.nama.trim()) {
    return { ok: false, pesan: 'Nama tidak boleh kosong' }
  }

  updateUser(email, {
    nama: data.nama.trim(),
    prodi: data.prodi.trim(),
    fakultas: data.fakultas.trim(),
    telepon: data.telepon.trim(),
  })

  // Perbarui nama di sesi login supaya sapaan ikut berubah
  const sesi = JSON.parse(localStorage.getItem(KEY_SESSION))
  if (sesi) {
    localStorage.setItem(
      KEY_SESSION,
      JSON.stringify({ ...sesi, nama: data.nama.trim() })
    )
  }
  return { ok: true }
}

export function gantiPassword(email, lama, baru) {
  const akun = getUsers().find((u) => u.email === email)

  if (!akun || akun.password !== lama) {
    return { ok: false, pesan: 'Password lama salah' }
  }
  if (baru.length < 6) {
    return { ok: false, pesan: 'Password baru minimal 6 karakter' }
  }
  if (baru === lama) {
    return { ok: false, pesan: 'Password baru tidak boleh sama dengan yang lama' }
  }

  updateUser(email, { password: baru })
  return { ok: true }
}