import React, { useEffect, useState } from 'react'
import { getOrders, updateOrderStatus, type Order } from '../api'
import { formatVND } from '../utils/money'
import { toast } from 'sonner'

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

const NEXT_STATUSES: Record<string, string[]> = {
  New: ['Shipping', 'Cancelled'],
  Shipping: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    getOrders()
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function changeStatus(order: Order, status: string) {
    try {
      await updateOrderStatus(order.id, status)
      toast.success(`Đã chuyển đơn ${order.id} sang ${STATUS_LABELS[status] || status}`)
      load()
    } catch {
      toast.error('Không thể cập nhật trạng thái')
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-sans font-bold text-xl text-midnight mb-6">Quản lý đơn hàng</h1>

      {loading ? (
        <div className="text-center py-12 text-midnight/40 font-sans">Đang tải...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-midnight/40 font-sans">Chưa có đơn hàng nào</div>
      ) : (
        <div className="bg-white rounded-2xl overflow-hidden">
          <table className="w-full text-sm font-sans">
            <thead className="bg-page text-midnight/60 text-xs uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Mã đơn</th>
                <th className="px-4 py-3 text-left">Khách hàng</th>
                <th className="px-4 py-3 text-left">Ngày đặt</th>
                <th className="px-4 py-3 text-right">Tổng</th>
                <th className="px-4 py-3 text-left">Trạng thái</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sea-mist/40">
              {orders.map((order) => (
                <React.Fragment key={order.id}>
                  <tr
                    key={order.id}
                    className="hover:bg-page/50 transition-colors cursor-pointer"
                    onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  >
                    <td className="px-4 py-3 font-mono font-bold text-midnight">{order.id}</td>
                    <td className="px-4 py-3 text-midnight">{order.customer_name}</td>
                    <td className="px-4 py-3 text-midnight/60">
                      {new Date(order.created_at).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-midnight">{formatVND(order.total)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status] || ''}`}>
                        {STATUS_LABELS[order.status] || order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {NEXT_STATUSES[order.status]?.length > 0 && (
                        <div className="flex gap-1 justify-end" onClick={(e) => e.stopPropagation()}>
                          {NEXT_STATUSES[order.status].map((s) => (
                            <button
                              key={s}
                              onClick={() => changeStatus(order, s)}
                              className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-opacity hover:opacity-80 ${
                                s === 'Cancelled' ? 'bg-raspberry/15 text-raspberry' : 'bg-sea-green/15 text-sea-green-dark'
                              }`}
                            >
                              {STATUS_LABELS[s]}
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                  {expanded === order.id && (
                    <tr key={`${order.id}-detail`} className="bg-page/60">
                      <td colSpan={6} className="px-6 py-4">
                        <div className="text-xs font-sans text-midnight/60 mb-2">Chi tiết đơn — {order.phone} · {order.email} · {order.address}</div>
                        <div className="flex flex-col gap-1">
                          {order.lines.map((l, i) => (
                            <div key={i} className="flex justify-between text-sm">
                              <span className="font-sans text-midnight">{l.product_name} × {l.quantity}</span>
                              <span className="font-mono text-midnight">{formatVND(l.unit_price * l.quantity)}</span>
                            </div>
                          ))}
                          <div className="flex justify-between text-sm pt-1 border-t border-sea-mist">
                            <span className="font-sans text-midnight/60">Phí vận chuyển</span>
                            <span className="font-mono text-midnight/60">{formatVND(order.shipping_fee)}</span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
