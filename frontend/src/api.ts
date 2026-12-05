import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export interface Product {
  id: string
  name: string
  category: string
  grade: 'A' | 'B' | 'C' | 'Parts'
  battery: number | null
  price: number
  stock: number
  description: string
  image: string | null
}

export interface OrderLine {
  product_id: string
  product_name: string
  unit_price: number
  quantity: number
}

export interface Order {
  id: string
  customer_name: string
  phone: string
  email: string
  address: string
  shipping_fee: number
  total: number
  status: 'New' | 'Shipping' | 'Completed' | 'Cancelled'
  created_at: string
  lines: OrderLine[]
}

export interface AdminOverview {
  revenue: number
  order_count: number
  low_stock: Product[]
}

// Products
export const getProducts = (params?: {
  search?: string
  category?: string
  grade?: string
  sort?: string
}) => api.get<Product[]>('/products', { params }).then((r) => r.data)

export const getProduct = (id: string) =>
  api.get<Product>(`/products/${id}`).then((r) => r.data)

export const createProduct = (data: Partial<Product>) =>
  api.post<Product>('/products', data).then((r) => r.data)

export const updateProduct = (id: string, data: Partial<Product>) =>
  api.put<Product>(`/products/${id}`, data).then((r) => r.data)

export const deleteProduct = (id: string) =>
  api.delete(`/products/${id}`).then((r) => r.data)

// Orders
export interface PlaceOrderPayload {
  customer_name: string
  phone: string
  email: string
  address: string
  lines: { product_id: string; quantity: number }[]
}

export const placeOrder = (data: PlaceOrderPayload) =>
  api.post<Order>('/orders', data).then((r) => r.data)

export const getOrders = () =>
  api.get<Order[]>('/orders').then((r) => r.data)

export const updateOrderStatus = (id: string, status: string) =>
  api.patch<Order>(`/orders/${id}/status`, { status }).then((r) => r.data)

export const lookupOrders = (phone: string) =>
  api.get<Order[]>('/orders/lookup', { params: { phone } }).then((r) => r.data)

export const getAdminOverview = () =>
  api.get<AdminOverview>('/admin/overview').then((r) => r.data)
