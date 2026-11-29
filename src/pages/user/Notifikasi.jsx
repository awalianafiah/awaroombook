import { useState } from 'react'
import { getNotif, tandaiDibaca, tandaiSemuaDibaca } from '../../utils/notifications'

export default function Notifikasi() {
  const user = JSON.parse(localStorage.getItem('user'))
  const [daftar, setDaftar] = useState(getNotif(user.email))

  const muat = () => setDaftar(getNotif(user.email))
  const belumDibaca = daftar.filter((n) => !n.dibaca).length

  const baca = (n) => {
    if (n.dibaca) return
    tandaiDibaca(n.id)
    muat()
  }

  const bacaSemua = () => {
    tandaiSemuaDibaca(user.email)
    muat()
  }

  return (
    <div className="max-w-2xl">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
        <h1 className="text-2xl font-bold text-brand-navy">Notifikasi</h1>
        {belumDibaca > 0 && (
          <button onClick={bacaSemua} className="text-sm text-brand-navy font-semibold hover:underline">
            Tandai semua sudah dibaca
          </button>
        )}
      </div>

      {daftar.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
          Belum ada notifikasi.
        </div>
      ) : (
        <div className="space-y-2">
          {daftar.map((n) => (
            <button
              key={n.id}
              onClick={() => baca(n)}
              className={`w-full text-left rounded-xl shadow p-4 ${
                n.dibaca ? 'bg-white' : 'bg-brand-sky/20 border-l-4 border-brand-navy'
              }`}
            >
              <p className="text-sm text-gray-800">{n.pesan}</p>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(n.waktu).toLocaleString('id-ID')}
                {!n.dibaca && ' • Baru'}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}