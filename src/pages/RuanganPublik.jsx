import Navbar from '../components/Navbar'
import DetailRuangan from './user/DetailRuangan'

export default function RuanganPublik() {
  return (
    <div className="min-h-screen bg-brand-snow">
      <Navbar />
      <div className="p-6">
        <DetailRuangan />
      </div>
    </div>
  )
}