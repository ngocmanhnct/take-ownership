import { Link } from 'react-router-dom'
import type { Product } from '../api'
import { GradeBadge } from './GradeBadge'
import { BatteryBar } from './BatteryBar'
import { formatVND } from '../utils/money'

export function ProductCard({ p }: { p: Product }) {
  const sold = p.stock === 0
  return (
    <Link
      to={`/product/${p.id}`}
      className="bg-white rounded-2xl overflow-hidden hover:shadow-md transition-shadow flex flex-col"
    >
      <div className="relative aspect-square bg-page overflow-hidden">
        {p.image ? (
          <img
            src={`/images/${p.image.replace('images/', '')}`}
            alt={p.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-midnight/20 text-5xl">📦</div>
        )}
        {sold && (
          <div className="absolute inset-0 bg-midnight/50 flex items-center justify-center">
            <span className="bg-raspberry text-white text-sm font-sans font-semibold px-3 py-1 rounded-full">
              Hết hàng
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <span className="font-sans font-semibold text-midnight text-sm leading-snug line-clamp-2 flex-1">
            {p.name}
          </span>
          <GradeBadge grade={p.grade} />
        </div>

        <BatteryBar battery={p.battery} />

        <div className="mt-auto pt-2 flex items-center justify-between">
          <span className="font-mono font-bold text-midnight">{formatVND(p.price)}</span>
          {!sold && (
            <span className="text-xs font-sans text-midnight/50">Còn {p.stock}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
