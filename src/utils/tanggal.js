export const namaHari = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

export const namaBulan = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

// Tanggal ke teks YYYY-MM-DD (waktu lokal)
export const fmt = (d) => d.toLocaleDateString('en-CA')

export function tambahHari(d, n) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

// Awal minggu = hari Senin
export function awalMinggu(d) {
  const x = new Date(d)
  const geser = (x.getDay() + 6) % 7
  x.setDate(x.getDate() - geser)
  return x
}