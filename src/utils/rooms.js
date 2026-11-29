import { rooms as seedRooms } from '../data/rooms'
import { getBookings, statusEfektif } from './bookings'

const KEY_ROOMS = 'awa_rooms'
const KEY_BLD = 'awa_buildings'

function seedBuildings() {
  const nama = [...new Set(seedRooms.map((r) => r.gedung))]
  return nama.map((n, i) => ({
    id: i + 1,
    nama: n,
    jumlahLantai: Math.max(
      ...seedRooms.filter((r) => r.gedung === n).map((r) => r.lantai)
    ),
    keterangan: '',
  }))
}

function baca(key, awal) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(data)) return data
  } catch {
    // data rusak, pakai data awal
  }
  localStorage.setItem(key, JSON.stringify(awal))
  return awal
}

export const getRooms = () => baca(KEY_ROOMS, seedRooms)
export const getBuildings = () => baca(KEY_BLD, seedBuildings())

const simpanRooms = (list) => localStorage.setItem(KEY_ROOMS, JSON.stringify(list))
const simpanBld = (list) => localStorage.setItem(KEY_BLD, JSON.stringify(list))

/* ---------- RUANGAN ---------- */

function validasiRuangan(data, idSendiri) {
  const wajib = ['kode', 'nama', 'gedung', 'lantai', 'kapasitas']
  if (wajib.some((k) => !String(data[k]).trim())) {
    return 'Kode, nama, gedung, lantai, dan kapasitas wajib diisi'
  }
  if (Number(data.kapasitas) < 1) return 'Kapasitas minimal 1 orang'

  const gedung = getBuildings().find((g) => g.nama === data.gedung)
  if (!gedung) return 'Gedung tidak ditemukan'

  const lantai = Number(data.lantai)
  if (lantai < 1 || lantai > gedung.jumlahLantai) {
    return `Lantai harus antara 1 sampai ${gedung.jumlahLantai}`
  }

  const kembar = getRooms().some(
    (r) =>
      r.id !== idSendiri &&
      r.kode.toLowerCase() === data.kode.trim().toLowerCase()
  )
  if (kembar) return 'Kode ruangan sudah dipakai'

  return null
}

function rapikan(data) {
  return {
    kode: data.kode.trim(),
    nama: data.nama.trim(),
    gedung: data.gedung,
    lantai: Number(data.lantai),
    kapasitas: Number(data.kapasitas),
    fasilitas: String(data.fasilitas)
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean),
    status: data.status,
    deskripsi: data.deskripsi.trim(),
  }
}

export function tambahRuangan(data) {
  const pesan = validasiRuangan(data, null)
  if (pesan) return { ok: false, pesan }

  const list = getRooms()
  const id = list.length ? Math.max(...list.map((r) => r.id)) + 1 : 1
  simpanRooms([...list, { id, ...rapikan(data) }])
  return { ok: true }
}

export function ubahRuangan(id, data) {
  const pesan = validasiRuangan(data, id)
  if (pesan) return { ok: false, pesan }

  simpanRooms(getRooms().map((r) => (r.id === id ? { id, ...rapikan(data) } : r)))
  return { ok: true }
}

export function hapusRuangan(id) {
  const aktif = getBookings().some((b) => {
    if (b.roomId !== id) return false
    const s = statusEfektif(b)
    return s === 'menunggu' || s === 'disetujui'
  })
  if (aktif) {
    return { ok: false, pesan: 'Ruangan masih punya booking aktif, tidak bisa dihapus' }
  }

  simpanRooms(getRooms().filter((r) => r.id !== id))
  return { ok: true }
}

/* ---------- GEDUNG ---------- */

function validasiGedung(data, idSendiri) {
  if (!data.nama.trim()) return 'Nama gedung wajib diisi'
  if (Number(data.jumlahLantai) < 1) return 'Jumlah lantai minimal 1'

  const kembar = getBuildings().some(
    (g) =>
      g.id !== idSendiri &&
      g.nama.toLowerCase() === data.nama.trim().toLowerCase()
  )
  if (kembar) return 'Nama gedung sudah dipakai'

  return null
}

export function tambahGedung(data) {
  const pesan = validasiGedung(data, null)
  if (pesan) return { ok: false, pesan }

  const list = getBuildings()
  const id = list.length ? Math.max(...list.map((g) => g.id)) + 1 : 1
  simpanBld([
    ...list,
    {
      id,
      nama: data.nama.trim(),
      jumlahLantai: Number(data.jumlahLantai),
      keterangan: data.keterangan.trim(),
    },
  ])
  return { ok: true }
}

export function ubahGedung(id, data) {
  const pesan = validasiGedung(data, id)
  if (pesan) return { ok: false, pesan }

  const lama = getBuildings().find((g) => g.id === id)
  const lantaiTertinggi = Math.max(
    0,
    ...getRooms().filter((r) => r.gedung === lama.nama).map((r) => r.lantai)
  )
  if (Number(data.jumlahLantai) < lantaiTertinggi) {
    return {
      ok: false,
      pesan: `Sudah ada ruangan di lantai ${lantaiTertinggi}, jumlah lantai tidak boleh lebih kecil`,
    }
  }

  const namaBaru = data.nama.trim()
  simpanBld(
    getBuildings().map((g) =>
      g.id === id
        ? { id, nama: namaBaru, jumlahLantai: Number(data.jumlahLantai), keterangan: data.keterangan.trim() }
        : g
    )
  )

  // Kalau nama gedung berubah, ruangan di dalamnya ikut diperbarui
  if (namaBaru !== lama.nama) {
    simpanRooms(
      getRooms().map((r) => (r.gedung === lama.nama ? { ...r, gedung: namaBaru } : r))
    )
  }
  return { ok: true }
}

export function hapusGedung(id) {
  const g = getBuildings().find((x) => x.id === id)
  if (getRooms().some((r) => r.gedung === g.nama)) {
    return { ok: false, pesan: 'Gedung masih punya ruangan, hapus atau pindahkan ruangannya dulu' }
  }
  simpanBld(getBuildings().filter((x) => x.id !== id))
  return { ok: true }
}