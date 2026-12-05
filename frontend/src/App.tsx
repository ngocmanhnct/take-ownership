import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { CartProvider } from './CartContext'
import { Header } from './components/Header'
import Home from './pages/Home'
import ProductPage from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'
import OrderLookup from './pages/OrderLookup'
import AdminOverviewPage from './pages/AdminOverview'

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <div className="min-h-screen bg-page font-sans">
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation/:id" element={<Confirmation />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/overview" element={<AdminOverviewPage />} />
            <Route path="/lookup" element={<OrderLookup />} />
          </Routes>
        </div>
        <Toaster position="bottom-right" richColors />
      </CartProvider>
    </BrowserRouter>
  )
}
