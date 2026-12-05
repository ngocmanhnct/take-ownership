import { useState } from 'react'
import { lookupOrders, type Order } from '../api'
import { formatVND } from '../utils/money'
import { Search } from 'lucide-react'

const STATUS_LABELS: Record<string, string> = {
  New: 'Mới',
  Shipping: 'Đang giao',
  Completed: 'Hoàn thành',
  Cancelled: 'Đã huỷ',
}

const STATUS_COLORS: Record<string, string> = {
  New: 'bg-cerulean/15 text-cerulean',
  Shipping: 'bg-marigold/20 text-marigold-dark',
  Completed: 'bg-sea-green/15 text-sea-green-dark',
  Cancelled: 'bg-raspberry/15 text-raspberry',
}

export default function OrderLookup() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!/^0\d{9}$/.test(phone)) {
      setError('Số điện thoại phải có 10 chữ số và bắt đầu bằng 0')
      return
    }
    setError('')
    setLoading(true)
    try {
      const result = await lookupOrders(phone)
      setOrders(result)
    } catch {
      setError('Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="font-sans font-bold text-xl text-midnight mb-2">Tra cứu đơn hàng</h1>
      <p className="font-sans text-midnight/60 text-sm mb-6">Nhập số điện thoại để xem đơn hàng của bạn</p>

      <form onSubmit={handleSearch} className="flex gap-3 mb-2">
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0901234567"
          className="flex-1 px-4 py-2.5 rounded-xl bg-white border-0 font-sans text-sm text-midnight placeholder:text-midnight/40 focus:outline-none focus:ring-2 focus:ring-sea-green"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 bg-sea-green text-midnight font-sans font-semibold px-5 py-2.5 rounded-xl hover:bg-sea-green-dark transition-colors disabled:opacity-60"
        >
          <Search className="w-4 h-4" /> Tìm
        </button>
      </form>
      {error && <p className="text-raspberry text-xs font-sans mb-4">{error}</p>}

      {orders !== null && (
        orders.length === 0 ? (
          <div className="text-center py-8 text-midnight/40 font-sans">Không tìm thấy đơn hàng nào</div>
        ) : (
          <div className="flex flex-col gap-3 mt-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="font-mono font-bold text-midnight">{order.id}</span>
                    <span className="font-sans text-xs text-midnight/50 ml-3">
                      {new Date(order.created_at).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status] || ''}`}>
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                </div>
                {order.lines.map((l, i) => (
                  <div key={i} className="flex justify-between text-sm font-sans text-midnight/70">
                    <span>{l.product_name} × {l.quantity}</span>
                    <span className="font-mono">{formatVND(l.unit_price * l.quantity)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-sans font-bold text-midnight pt-3 mt-2 border-t border-sea-mist">
                  <span>Tổng</span>
                  <span className="font-mono">{formatVND(order.total)}</span>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </main>
  )
}
