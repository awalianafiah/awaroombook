import { tambahNotif } from './notifications'
import { getPengaturan } from './pengaturan'

const KEY = 'awa_bookings'
const KEY_JADWAL = 'awa_jadwal'

/* ---------- DATA DASAR ---------- */

export function getBookings() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

function simpan(list) { 
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function getJadwal() {
  try {
    return JSON.parse(localStorage.getItem(KEY_JADWAL)) || []
  } catch {
    return []
  }
}

function simpanJadwal(list) {
  localStorage.setItem(KEY_JADWAL, JSON.stringify(list))
}

export function getUserBookings(email) {
  return getBookings().filter((b) => b.email === email)
}

/* ---------- JADWAL RUANGAN ---------- */

// Jadwal ruangan = booking disetujui + kegiatan/penutupan dari admin
export function getRoomSchedule(roomId, abaikanJadwalId = null) {
  const booking = getBookings().filter(
    (b) => b.roomId === roomId && b.status === 'disetujui'
  )
  const jadwal = getJadwal()
    .filter((j) => j.roomId === roomId && j.id !== abaikanJadwalId)
    .map((j) => ({ ...j, status: 'disetujui' }))
  return [...booking, ...jadwal]
}

export function isRoomFree(roomId, tanggal, mulai, selesai, abaikanJadwalId = null) {
  return !getRoomSchedule(roomId, abaikanJadwalId).some(
    (b) => b.tanggal === tanggal && mulai < b.selesai && selesai > b.mulai
  )
}

// Booking disetujui yang waktunya sudah lewat dianggap selesai
export function statusEfektif(b) {
  if (b.status === 'disetujui') {
    const akhir = new Date(`${b.tanggal}T${b.selesai}`)
    if (akhir < new Date()) return 'selesai'
  }
  return b.status
}

/* ---------- BOOKING ---------- */

export function validasiBooking(room, form) {
  const peng = getPengaturan()

  const wajib = ['tanggal', 'mulai', 'selesai', 'peserta', 'keperluan']
  if (wajib.some((k) => !String(form[k]).trim())) {
    return 'Semua data wajib diisi'
  }

  const awal = new Date(`${form.tanggal}T${form.mulai}`)
  const akhir = new Date(`${form.tanggal}T${form.selesai}`)

  if (awal < new Date()) return 'Waktu mulai tidak boleh sudah lewat'

  if (peng.minJamSebelum > 0) {
    const selisihJam = (awal - new Date()) / 3600000
    if (selisihJam < peng.minJamSebelum) {
      return `Pengajuan minimal ${peng.minJamSebelum} jam sebelum waktu mulai`
    }
  }

  const batas = new Date()
  batas.setDate(batas.getDate() + peng.maksHariDiMuka)
  if (awal > batas) {
    return `Booking maksimal ${peng.maksHariDiMuka} hari ke depan`
  }

  if (form.selesai <= form.mulai) {
    return 'Jam selesai harus lebih besar dari jam mulai'
  }

  const durasi = (akhir - awal) / 3600000
  if (durasi > peng.maksDurasiJam) {
    return `Durasi maksimal ${peng.maksDurasiJam} jam`
  }

  const peserta = Number(form.peserta)
  if (!Number.isInteger(peserta) || peserta < 1) {
    return 'Jumlah peserta tidak valid'
  }
  if (peserta > room.kapasitas) {
    return `Jumlah peserta melebihi kapasitas ruangan (${room.kapasitas} orang)`
  }

  if (!isRoomFree(room.id, form.tanggal, form.mulai, form.selesai)) {
    return 'Ruangan sudah dipesan pada jam tersebut. Pilih waktu lain.'
  }

  return null
}

export function buatBooking(room, akun, form) {
  const pesan = validasiBooking(room, form)
  if (pesan) return { ok: false, pesan }

  const auto = getPengaturan().autoApprove

  const baru = {
    id: Date.now(),
    roomId: room.id,
    email: akun.email,
    nama: akun.nama,
    nim: akun.nim || '',
    prodi: akun.prodi || '',
    tanggal: form.tanggal,
    mulai: form.mulai,
    selesai: form.selesai,
    peserta: Number(form.peserta),
    keperluan: form.keperluan.trim(),
    keterangan: form.keterangan.trim(),
    status: auto ? 'disetujui' : 'menunggu',
    alasanTolak: '',
    dibuat: new Date().toISOString(),
  }

  simpan([...getBookings(), baru])
  tambahNotif(
    akun.email,
    auto
      ? `Booking kamu pada ${baru.tanggal} pukul ${baru.mulai}-${baru.selesai} berhasil dan langsung disetujui.`
      : `Booking kamu pada ${baru.tanggal} pukul ${baru.mulai}-${baru.selesai} berhasil diajukan dan menunggu persetujuan admin.`
  )
  return { ok: true, booking: baru }
}

export function batalkanBooking(id) {
  const list = getBookings()
  const b = list.find((x) => x.id === id)
  if (!b) return { ok: false, pesan: 'Booking tidak ditemukan' }

  const status = statusEfektif(b)
  const belumMulai = new Date(`${b.tanggal}T${b.mulai}`) > new Date()

  const boleh = status === 'menunggu' || (status === 'disetujui' && belumMulai)
  if (!boleh) {
    return { ok: false, pesan: 'Booking ini tidak bisa dibatalkan lagi' }
  }

  b.status = 'dibatalkan'
  simpan(list)
  tambahNotif(
    b.email,
    `Booking kamu pada ${b.tanggal} pukul ${b.mulai}-${b.selesai} dibatalkan.`
  )
  return { ok: true }
}

export function putuskanBooking(id, setuju, alasan = '') {
  const list = getBookings()
  const b = list.find((x) => x.id === id)

  if (!b) return { ok: false, pesan: 'Booking tidak ditemukan' }
  if (b.status !== 'menunggu') {
    return { ok: false, pesan: 'Booking ini sudah diputuskan atau dibatalkan' }
  }

  if (setuju) {
    // Cegah pemesanan ganda: cek lagi ke booking yang sudah disetujui
    if (!isRoomFree(b.roomId, b.tanggal, b.mulai, b.selesai)) {
      return {
        ok: false,
        pesan: 'Bentrok dengan booking lain yang sudah disetujui. Tolak pengajuan ini.',
      }
    }
    b.status = 'disetujui'
  } else {
    if (!alasan.trim()) {
      return { ok: false, pesan: 'Alasan penolakan wajib diisi' }
    }
    b.status = 'ditolak'
    b.alasanTolak = alasan.trim()
  }

  b.diputuskan = new Date().toISOString()
  simpan(list)

  const waktu = `${b.tanggal} pukul ${b.mulai}-${b.selesai}`
  tambahNotif(
    b.email,
    setuju
      ? `Booking kamu pada ${waktu} disetujui.`
      : `Booking kamu pada ${waktu} ditolak. Alasan: ${b.alasanTolak}`
  )

  return { ok: true }
}

/* ---------- JADWAL KEGIATAN / PENUTUPAN (ADMIN) ---------- */

function validasiJadwal(data, idSendiri) {
  if (
    !data.roomId ||
    !data.tanggal ||
    !data.mulai ||
    !data.selesai ||
    !data.judul.trim()
  ) {
    return 'Semua data wajib diisi'
  }
  if (data.selesai <= data.mulai) {
    return 'Jam selesai harus lebih besar dari jam mulai'
  }
  if (!isRoomFree(Number(data.roomId), data.tanggal, data.mulai, data.selesai, idSendiri)) {
    return 'Bentrok dengan jadwal atau booking yang sudah disetujui pada ruangan ini'
  }
  return null
}

function rapikanJadwal(data) {
  return {
    roomId: Number(data.roomId),
    tanggal: data.tanggal,
    mulai: data.mulai,
    selesai: data.selesai,
    jenis: data.jenis,
    judul: data.judul.trim(),
  }
}

export function tambahJadwal(data) {
  const pesan = validasiJadwal(data, null)
  if (pesan) return { ok: false, pesan }

  simpanJadwal([...getJadwal(), { id: Date.now(), ...rapikanJadwal(data) }])
  return { ok: true }
}

export function ubahJadwal(id, data) {
  const pesan = validasiJadwal(data, id)
  if (pesan) return { ok: false, pesan }

  simpanJadwal(
    getJadwal().map((j) => (j.id === id ? { id, ...rapikanJadwal(data) } : j))
  )
  return { ok: true }
}

export function hapusJadwal(id) {
  simpanJadwal(getJadwal().filter((j) => j.id !== id))
  return { ok: true }
}