import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { formatVND, calcShipping } from '../utils/money'
import { Trash2, Minus, Plus, ShoppingCart } from 'lucide-react'

export default function Cart() {
  const { items, update, remove, total, count } = useCart()
  const navigate = useNavigate()
  const shipping = calcShipping(total)

  if (count === 0) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-16 text-center">
        <ShoppingCart className="w-12 h-12 text-midnight/20 mx-auto mb-4" />
        <p className="font-sans text-midnight/50 mb-6">Giỏ hàng trống</p>
        <Link
          to="/"
          className="bg-sea-green text-midnight font-sans font-semibold px-6 py-3 rounded-xl hover:bg-sea-green-dark transition-colors inline-block"
        >
          Tiếp tục mua sắm
        </Link>
      </main>
    )
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="font-sans font-bold text-xl text-midnight mb-6">Giỏ hàng ({count} chiếc)</h1>

      <div className="flex flex-col gap-3 mb-6">
        {items.map((item) => (
          <div key={item.product_id} className="bg-white rounded-2xl p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-page shrink-0">
              {item.image ? (
                <img
                  src={`/images/${item.image.replace('images/', '')}`}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-sans font-semibold text-midnight text-sm truncate">{item.name}</p>
              <p className="font-mono text-midnight/70 text-sm">{formatVND(item.price)}</p>
            </div>

            <div className="flex items-center bg-page rounded-xl overflow-hidden">
              <button
                onClick={() => update(item.product_id, item.quantity - 1)}
                className="p-2 hover:bg-sea-mist transition-colors"
              >
                <Minus className="w-3.5 h-3.5 text-midnight" />
              </button>
              <span className="font-mono px-3 text-midnight text-sm">{item.quantity}</span>
              <button
                onClick={() => update(item.product_id, item.quantity + 1)}
                disabled={item.quantity >= item.stock}
                className="p-2 hover:bg-sea-mist transition-colors disabled:opacity-30"
              >
                <Plus className="w-3.5 h-3.5 text-midnight" />
              </button>
            </div>

            <span className="font-mono font-semibold text-midnight text-sm w-24 text-right">
              {formatVND(item.price * item.quantity)}
            </span>

            <button onClick={() => remove(item.product_id)} className="text-midnight/30 hover:text-raspberry transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-6">
        <div className="flex justify-between font-sans text-sm text-midnight/70 mb-2">
          <span>Tạm tính</span>
          <span className="font-mono">{formatVND(total)}</span>
        </div>
        <div className="flex justify-between font-sans text-sm text-midnight/70 mb-4">
          <span>Phí vận chuyển</span>
          <span className="font-mono">{shipping === 0 ? 'Miễn phí' : formatVND(shipping)}</span>
        </div>
        <div className="flex justify-between font-sans font-bold text-midnight text-lg border-t border-sea-mist pt-4 mb-6">
          <span>Tổng cộng</span>
          <span className="font-mono">{formatVND(total + shipping)}</span>
        </div>
        <button
          onClick={() => navigate('/checkout')}
          className="w-full bg-sea-green text-midnight font-sans font-semibold py-3.5 rounded-xl hover:bg-sea-green-dark transition-colors"
        >
          Tiến hành thanh toán
        </button>
      </div>
    </main>
  )
}
