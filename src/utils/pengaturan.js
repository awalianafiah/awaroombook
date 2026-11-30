const KEY = 'awa_pengaturan'

export const bawaan = {
  namaWebsite: 'AwaRoomBook',
  //kontakEmail: 'admin@awaza.com',
  kontakTelepon: '',
  autoApprove: false,
  maksHariDiMuka: 30,
  maksDurasiJam: 4,
  minJamSebelum: 0,
  notifAktif: true,
}

export function getPengaturan() {
  try {
    return { ...bawaan, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }
  } catch {
    return { ...bawaan }
  }
}

export function simpanPengaturan(data) {
  const hari = Number(data.maksHariDiMuka)
  const durasi = Number(data.maksDurasiJam)
  const minJam = Number(data.minJamSebelum)

  if (!String(data.namaWebsite).trim()) {
    return { ok: false, pesan: 'Nama website wajib diisi' }
  }
  if (!Number.isInteger(hari) || hari < 1 || hari > 365) {
    return { ok: false, pesan: 'Maksimal hari di muka harus 1 sampai 365' }
  }
  if (!Number.isInteger(durasi) || durasi < 1 || durasi > 12) {
    return { ok: false, pesan: 'Durasi maksimal harus 1 sampai 12 jam' }
  }
  if (!Number.isInteger(minJam) || minJam < 0 || minJam > 72) {
    return { ok: false, pesan: 'Batas waktu pengajuan harus 0 sampai 72 jam' }
  }

  localStorage.setItem(
    KEY,
    JSON.stringify({
      namaWebsite: data.namaWebsite.trim(),
      kontakEmail: data.kontakEmail.trim(),
      kontakTelepon: data.kontakTelepon.trim(),
      autoApprove: Boolean(data.autoApprove),
      maksHariDiMuka: hari,
      maksDurasiJam: durasi,
      minJamSebelum: minJam,
      notifAktif: Boolean(data.notifAktif),
    })
  )
  return { ok: true }
}

export function resetPengaturan() {
  localStorage.removeItem(KEY)
}