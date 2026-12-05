import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts, type Product } from '../api'
import { ProductCard } from '../components/ProductCard'
import { SlidersHorizontal } from 'lucide-react'

const CATEGORIES = [
  { slug: '', label: 'Tất cả' },
  { slug: 'laptop', label: 'Laptop' },
  { slug: 'dien-thoai', label: 'Điện thoại' },
  { slug: 'may-tinh-bang', label: 'Máy tính bảng' },
  { slug: 'phu-kien', label: 'Phụ kiện' },
]
const GRADES = ['', 'A', 'B', 'C', 'Parts'] as const
const BATTERY_FILTERS = [
  { value: '', label: 'Tất cả' },
  { value: '80', label: 'Từ 80%' },
  { value: '90', label: 'Từ 90%' },
]
const SORTS = [
  { value: '', label: 'Mặc định' },
  { value: 'price_asc', label: 'Giá tăng dần' },
  { value: 'price_desc', label: 'Giá giảm dần' },
  { value: 'battery_desc', label: 'Pin cao nhất' },
  { value: 'battery_asc', label: 'Pin thấp nhất' },
]

export default function Home() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  const search = params.get('search') || ''
  const category = params.get('category') || ''
  const grade = params.get('grade') || ''
  const sort = params.get('sort') || ''
  const minBattery = params.get('minBattery') || ''

  useEffect(() => {
    setLoading(true)
    getProducts({ search, category, grade, sort })
      .then(setProducts)
      .catch(() => {/* API errors shown via network; don't throw uncaught */})
      .finally(() => setLoading(false))
  }, [search, category, grade, sort])

  const minBatteryNum = minBattery ? parseInt(minBattery, 10) : 0
  const displayed = minBatteryNum > 0
    ? products.filter((p) => p.battery !== null && p.battery >= minBatteryNum)
    : products

  function set(key: string, val: string) {
    const next = new URLSearchParams(params)
    if (val) next.set(key, val)
    else next.delete(key)
    setParams(next)
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <SlidersHorizontal className="w-4 h-4 text-midnight/40" />

        <div className="flex gap-1 flex-wrap">
          {CATEGORIES.map((c) => (
            <button
              key={c.slug}
              onClick={() => set('category', c.slug)}
              className={`px-3 py-1.5 rounded-xl text-sm font-sans transition-colors ${
                category === c.slug
                  ? 'bg-midnight text-white'
                  : 'bg-white text-midnight/70 hover:bg-sea-mist'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1 flex-wrap">
          {GRADES.map((g) => (
            <button
              key={g}
              onClick={() => set('grade', g)}
              className={`px-3 py-1.5 rounded-xl text-sm font-sans transition-colors ${
                grade === g
                  ? 'bg-midnight text-white'
                  : 'bg-white text-midnight/70 hover:bg-sea-mist'
              }`}
            >
              {g || 'Mọi hạng'}
            </button>
          ))}
        </div>

        <div className="flex gap-1 flex-wrap items-center">
          <span className="text-xs font-sans text-midnight/40 pr-1">Pin</span>
          {BATTERY_FILTERS.map((b) => (
            <button
              key={b.value}
              onClick={() => set('minBattery', b.value)}
              className={`px-3 py-1.5 rounded-xl text-sm font-sans transition-colors ${
                minBattery === b.value
                  ? 'bg-midnight text-white'
                  : 'bg-white text-midnight/70 hover:bg-sea-mist'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <select
          value={sort}
          onChange={(e) => set('sort', e.target.value)}
          className="ml-auto px-3 py-1.5 rounded-xl text-sm font-sans bg-white text-midnight border-0 focus:outline-none focus:ring-2 focus:ring-sea-green"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center py-16 text-midnight/40 font-sans">Đang tải...</div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-midnight/50 font-sans mb-4">Không tìm thấy sản phẩm nào</p>
          <button
            onClick={() => setParams({})}
            className="bg-sea-green text-midnight px-5 py-2.5 rounded-xl font-sans font-semibold hover:bg-sea-green-dark transition-colors"
          >
            Xem tất cả sản phẩm
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {displayed.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </main>
  )
}
