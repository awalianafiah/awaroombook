import { getPengaturan } from './pengaturan'

const KEY = 'awa_notif'

export function getAllNotif() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

function simpan(list) {
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function getNotif(email) {
  return getAllNotif()
    .filter((n) => n.email === email)
    .sort((a, b) => b.waktu.localeCompare(a.waktu))
}

export function jumlahBelumDibaca(email) {
  return getNotif(email).filter((n) => !n.dibaca).length
}

export function tambahNotif(email, pesan) {
  if (!getPengaturan().notifAktif) return
  const list = getAllNotif()
  list.push({
    id: Date.now() + Math.random(),
    email,
    pesan,
    dibaca: false,
    waktu: new Date().toISOString(),
  })
  simpan(list)
}

export function tandaiDibaca(id) {
  simpan(getAllNotif().map((n) => (n.id === id ? { ...n, dibaca: true } : n)))
}

export function tandaiSemuaDibaca(email) {
  simpan(getAllNotif().map((n) => (n.email === email ? { ...n, dibaca: true } : n)))
}