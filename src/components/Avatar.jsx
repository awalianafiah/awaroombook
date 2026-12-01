import Ikon from './Ikon'

// Dua huruf awal dari nama, contoh "Awalia Putri" jadi "AP"
function inisial(nama = '') {
  const kata = nama.trim().split(/\s+/).filter(Boolean)
  if (kata.length === 0) return ''
  if (kata.length === 1) return kata[0].slice(0, 2).toUpperCase()
  return (kata[0][0] + kata[kata.length - 1][0]).toUpperCase()
}

// Avatar bulat. Kalau ada foto, foto yang tampil. Kalau tidak, inisial di atas gradasi tema.
// Contoh: <Avatar nama={akun.nama} foto={akun.foto} className="w-24 h-24 text-3xl" />
export default function Avatar({ nama, foto, className = 'w-12 h-12 text-base' }) {
  const huruf = inisial(nama)

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold text-white ring-4 ring-white shadow-md ${className}`}
      style={foto ? undefined : { background: 'var(--grad-login)' }}
    >
      {foto ? (
        <img src={foto} alt={`Foto profil ${nama || ''}`} className="h-full w-full object-cover" />
      ) : huruf ? (
        <span className="text-brand-lime">{huruf}</span>
      ) : (
        <Ikon nama="user" className="h-1/2 w-1/2 text-brand-lime" />
      )}
    </span>
  )
}