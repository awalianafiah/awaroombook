export const menuBeranda = [
  { id: 'home', label: 'Home' },
  { id: 'ruangan', label: 'Daftar Ruangan' },
  { id: 'jadwal', label: 'Jadwal Ruangan' },
  { id: 'tentang', label: 'Tentang Kami' },
  { id: 'panduan', label: 'Panduan' },
]

// Mengubah "#ruangan" menjadi "ruangan". Jika tidak dikenal, kembali ke home.
export function halamanAktif(hash) {
  const id = String(hash || '').replace('#', '')
  return menuBeranda.some((m) => m.id === id) ? id : 'home'
}