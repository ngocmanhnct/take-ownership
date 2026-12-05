import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, type Product } from '../api'
import { GradeBadge } from '../components/GradeBadge'
import { BatteryBar } from '../components/BatteryBar'
import { formatVND } from '../utils/money'
import { useCart } from '../CartContext'
import { toast } from 'sonner'
import { ShoppingCart, ArrowLeft, Minus, Plus } from 'lucide-react'

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { add } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getProduct(id)
      .then((p) => { setProduct(p); setQty(1) })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  if (loading) return <div className="text-center py-16 text-midnight/40 font-sans">Đang tải...</div>
  if (!product) return null

  const sold = product.stock === 0

  function handleAdd() {
    if (!product || sold) return
    add({
      product_id: product.id,
      name: product.name,
      price: product.price,
      stock: product.stock,
      image: product.image,
    }, qty)
    toast.success(`Đã thêm ${product.name} vào giỏ hàng`)
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm font-sans text-midnight/50 hover:text-midnight mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Quay lại
      </button>

      <div className="bg-white rounded-2xl overflow-hidden grid md:grid-cols-2 gap-0">
        <div className="aspect-square bg-page overflow-hidden">
          {product.image ? (
            <img
              src={`/images/${product.image.replace('images/', '')}`}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-8xl">📦</div>
          )}
        </div>

        <div className="p-8 flex flex-col gap-5">
          <div>
            <h1 className="font-sans font-bold text-2xl text-midnight mb-2">{product.name}</h1>
            <GradeBadge grade={product.grade} />
          </div>

          <div>
            <p className="text-xs font-sans text-midnight/50 uppercase tracking-wide mb-1">Pin</p>
            <BatteryBar battery={product.battery} />
          </div>

          <p className="font-sans text-midnight/70 text-sm leading-relaxed">{product.description}</p>

          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-2xl text-midnight">{formatVND(product.price)}</span>
            {!sold && (
              <span className="text-sm font-sans text-midnight/50">Còn {product.stock} chiếc</span>
            )}
          </div>

          {sold ? (
            <div className="bg-raspberry/10 text-raspberry font-sans font-semibold rounded-xl px-4 py-3 text-center">
              Hết hàng
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-page rounded-xl overflow-hidden">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-sea-mist transition-colors"
                >
                  <Minus className="w-4 h-4 text-midnight" />
                </button>
                <span className="font-mono px-4 text-midnight">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="p-2.5 hover:bg-sea-mist transition-colors"
                >
                  <Plus className="w-4 h-4 text-midnight" />
                </button>
              </div>
              <button
                onClick={handleAdd}
                className="flex-1 flex items-center justify-center gap-2 bg-sea-green text-midnight font-sans font-semibold py-3 rounded-xl hover:bg-sea-green-dark transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                Thêm vào giỏ
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
