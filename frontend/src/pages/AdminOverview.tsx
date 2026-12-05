import { useEffect, useState } from 'react'
import { getAdminOverview, type AdminOverview } from '../api'
import { formatVND } from '../utils/money'
import { TrendingUp, ShoppingBag, AlertTriangle } from 'lucide-react'
import { GradeBadge } from '../components/GradeBadge'

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverview | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAdminOverview()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-16 text-midnight/40 font-sans">Đang tải...</div>
  if (!data) return null

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-sans font-bold text-xl text-midnight mb-6">Tổng quan</h1>

      <div className="grid sm:grid-cols-2 gap-5 mb-8">
        <div className="bg-white rounded-2xl p-6 flex items-center gap-4">
          <div className="bg-sea-green/15 p-3 rounded-xl">
            <TrendingUp className="w-6 h-6 text-sea-green-dark" />
          </div>
          <div>
            <p className="font-sans text-sm text-midnight/60 mb-0.5">Doanh thu</p>
            <p className="font-mono font-bold text-2xl text-midnight">{formatVND(data.revenue)}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 flex items-center gap-4">
          <div className="bg-cerulean/10 p-3 rounded-xl">
            <ShoppingBag className="w-6 h-6 text-cerulean" />
          </div>
          <div>
            <p className="font-sans text-sm text-midnight/60 mb-0.5">Tổng đơn hàng</p>
            <p className="font-mono font-bold text-2xl text-midnight">{data.order_count}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-marigold-dark" />
          <h2 className="font-sans font-semibold text-midnight">Tồn kho thấp (≤ 3)</h2>
        </div>
        {data.low_stock.length === 0 ? (
          <p className="font-sans text-midnight/50 text-sm">Tất cả sản phẩm có đủ hàng</p>
        ) : (
          <div className="flex flex-col gap-2">
            {data.low_stock.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-sea-mist/50 last:border-0">
                <div className="flex items-center gap-3">
                  <GradeBadge grade={p.grade} />
                  <span className="font-sans text-sm text-midnight">{p.name}</span>
                </div>
                <span className={`font-mono text-sm font-bold ${p.stock === 0 ? 'text-raspberry' : 'text-marigold-dark'}`}>
                  {p.stock === 0 ? 'Hết hàng' : `Còn ${p.stock}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
