const MAKS_UKURAN_MB = 5
const SISI = 256 // foto dikecilkan jadi 256 x 256 piksel

// Membaca file gambar, memotong jadi persegi, mengecilkan, lalu mengembalikan teks base64.
// Contoh: const hasil = await kecilkanFoto(file)
export function kecilkanFoto(file) {
  return new Promise((resolve) => {
    if (!file || !file.type.startsWith('image/')) {
      resolve({ ok: false, pesan: 'File harus berupa gambar (JPG, PNG, atau WEBP)' })
      return
    }
    if (file.size > MAKS_UKURAN_MB * 1024 * 1024) {
      resolve({ ok: false, pesan: `Ukuran foto maksimal ${MAKS_UKURAN_MB} MB` })
      return
    }

    const pembaca = new FileReader()
    pembaca.onerror = () => resolve({ ok: false, pesan: 'Foto gagal dibaca' })
    pembaca.onload = () => {
      const gambar = new Image()
      gambar.onerror = () => resolve({ ok: false, pesan: 'Foto tidak bisa dibuka' })
      gambar.onload = () => {
        const sisi = Math.min(gambar.width, gambar.height)
        const x = (gambar.width - sisi) / 2
        const y = (gambar.height - sisi) / 2

        const kanvas = document.createElement('canvas')
        kanvas.width = SISI
        kanvas.height = SISI
        kanvas.getContext('2d').drawImage(gambar, x, y, sisi, sisi, 0, 0, SISI, SISI)

        resolve({ ok: true, data: kanvas.toDataURL('image/jpeg', 0.85) })
      }
      gambar.src = pembaca.result
    }
    pembaca.readAsDataURL(file)
  })
}