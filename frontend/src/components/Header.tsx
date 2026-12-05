import { ShoppingCart, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { useState } from 'react'

export function Header() {
  const { count } = useCart()
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    navigate(`/?search=${encodeURIComponent(q.trim())}`)
  }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link to="/" className="flex flex-col leading-none mr-2 shrink-0">
          <span className="font-sans font-bold text-lg text-midnight">Take Ownership</span>
          <span className="font-serif italic text-sm text-sea-green-dark">Máy cũ, giá thật</span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-midnight/40 w-4 h-4" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm thiết bị..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-page border-0 text-sm font-sans text-midnight placeholder:text-midnight/40 focus:outline-none focus:ring-2 focus:ring-sea-green"
            />
          </div>
        </form>

        <nav className="flex items-center gap-4 ml-auto text-sm font-sans">
          <Link to="/admin/products" className="text-midnight/60 hover:text-midnight transition-colors hidden sm:block">
            Sản phẩm
          </Link>
          <Link to="/admin/orders" className="text-midnight/60 hover:text-midnight transition-colors hidden sm:block">
            Đơn hàng
          </Link>
          <Link to="/cart" className="relative p-2 text-midnight hover:text-sea-green-dark transition-colors">
            <ShoppingCart className="w-6 h-6" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-raspberry text-white text-xs font-mono font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  )
}
