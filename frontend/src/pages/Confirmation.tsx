import { useParams, useLocation, Link } from 'react-router-dom'
import { formatVND } from '../utils/money'
import { CheckCircle } from 'lucide-react'
import type { Order } from '../api'

export default function Confirmation() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const order: Order | undefined = location.state?.order

  return (
    <main className="max-w-lg mx-auto px-4 py-16 text-center">
      <CheckCircle className="w-16 h-16 text-sea-green mx-auto mb-4" />
      <h1 className="font-sans font-bold text-2xl text-midnight mb-2">Đặt hàng thành công</h1>
      <p className="font-sans text-midnight/60 mb-6">Cảm ơn bạn đã mua hàng tại Take Ownership.</p>

      <div className="bg-white rounded-2xl p-6 text-left mb-6">
        <div className="flex justify-between mb-3">
          <span className="font-sans text-sm text-midnight/60">Mã đơn hàng</span>
          <span className="font-mono font-bold text-midnight">{id}</span>
        </div>
        {order && (
          <div className="flex justify-between">
            <span className="font-sans text-sm text-midnight/60">Tổng cộng</span>
            <span className="font-mono font-bold text-midnight">{formatVND(order.total)}</span>
          </div>
        )}
      </div>

      <Link
        to="/"
        className="bg-sea-green text-midnight font-sans font-semibold px-8 py-3 rounded-xl hover:bg-sea-green-dark transition-colors inline-block"
      >
        Tiếp tục mua sắm
      </Link>
    </main>
  )
}
