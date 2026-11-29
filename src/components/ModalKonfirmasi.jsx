import { useEffect } from 'react'

export default function ModalKonfirmasi({
  buka,
  judul,
  pesan,
  labelOk = 'Ya',
  bahaya = false,
  onOk,
  onBatal,
}) {
  // Tombol Esc menutup modal
  useEffect(() => {
    if (!buka) return
    const tutup = (e) => {
      if (e.key === 'Escape') onBatal()
    }
    window.addEventListener('keydown', tutup)
    return () => window.removeEventListener('keydown', tutup)
  }, [buka, onBatal])

  if (!buka) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onBatal}
    >
      <div
        className="bg-white rounded-xl shadow-lg w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold text-gray-800 mb-2">{judul}</h2>
        <p className="text-sm text-gray-600 mb-6">{pesan}</p>

        <div className="flex justify-end gap-2">
          <button onClick={onBatal} className="border px-4 py-2 rounded text-sm">
            Batal
          </button>
          <button
            onClick={onOk}
            className={`px-4 py-2 rounded text-sm text-white ${
              bahaya ? 'bg-red-600' : 'bg-brand-navy'
            }`}
          >
            {labelOk}
          </button>
        </div>
      </div>
    </div>
  )
}