import { useNavigate } from 'react-router-dom'
import { useRef } from 'react'
import { useCart } from '../CartContext'
import { placeOrder } from '../api'
import { formatVND, calcShipping } from '../utils/money'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'

const schema = z.object({
  customer_name: z.string().min(1, 'Vui lòng nhập họ tên'),
  phone: z
    .string()
    .min(1, 'Vui lòng nhập số điện thoại')
    .regex(/^0\d{9}$/, 'Số điện thoại phải có 10 chữ số và bắt đầu bằng 0'),
  email: z
    .string()
    .min(1, 'Vui lòng nhập email')
    .email('Email không hợp lệ'),
  address: z.string().min(1, 'Vui lòng nhập địa chỉ'),
})

type FormData = z.infer<typeof schema>

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="font-sans text-sm font-semibold text-midnight">{label}</label>
      {children}
      {error && <p className="text-raspberry text-xs font-sans">{error}</p>}
    </div>
  )
}

export default function Checkout() {
  const { items, total, clear } = useCart()
  const navigate = useNavigate()
  const shipping = calcShipping(total)
  const submittedRef = useRef(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  if (items.length === 0 && !submittedRef.current) {
    navigate('/')
    return null
  }

  async function onSubmit(data: FormData) {
    try {
      const order = await placeOrder({
        ...data,
        lines: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      })
      submittedRef.current = true
      clear()
      navigate(`/confirmation/${order.id}`, { state: { order } })
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Đặt hàng thất bại, vui lòng thử lại'
      toast.error(msg)
    }
  }

  const inputCls =
    'w-full px-4 py-2.5 rounded-xl bg-page border-0 font-sans text-sm text-midnight placeholder:text-midnight/40 focus:outline-none focus:ring-2 focus:ring-sea-green'

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-sans font-bold text-xl text-midnight mb-6">Thanh toán</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <div className="bg-white rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-sans font-semibold text-midnight">Thông tin khách hàng</h2>
            <Field label="Họ tên" error={errors.customer_name?.message}>
              <input {...register('customer_name')} placeholder="Nguyễn Văn A" className={inputCls} />
            </Field>
            <Field label="Số điện thoại" error={errors.phone?.message}>
              <input {...register('phone')} placeholder="0901234567" className={inputCls} />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <input {...register('email')} placeholder="email@domain.com" className={inputCls} />
            </Field>
            <Field label="Địa chỉ giao hàng" error={errors.address?.message}>
              <input {...register('address')} placeholder="Số nhà, đường, quận, thành phố" className={inputCls} />
            </Field>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-sea-green text-midnight font-sans font-semibold py-3.5 rounded-xl hover:bg-sea-green-dark transition-colors disabled:opacity-60"
          >
            {isSubmitting ? 'Đang xử lý...' : 'Đặt hàng'}
          </button>
        </form>

        <div className="bg-white rounded-2xl p-6 flex flex-col gap-3 h-fit">
          <h2 className="font-sans font-semibold text-midnight mb-2">Đơn hàng của bạn</h2>
          {items.map((i) => (
            <div key={i.product_id} className="flex justify-between text-sm font-sans text-midnight/80">
              <span className="flex-1 truncate pr-2">{i.name} × {i.quantity}</span>
              <span className="font-mono shrink-0">{formatVND(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="border-t border-sea-mist pt-3 flex flex-col gap-1">
            <div className="flex justify-between text-sm font-sans text-midnight/60">
              <span>Tạm tính</span>
              <span className="font-mono">{formatVND(total)}</span>
            </div>
            <div className="flex justify-between text-sm font-sans text-midnight/60">
              <span>Phí vận chuyển</span>
              <span className="font-mono">{shipping === 0 ? 'Miễn phí' : formatVND(shipping)}</span>
            </div>
            <div className="flex justify-between font-sans font-bold text-midnight pt-2">
              <span>Tổng cộng</span>
              <span className="font-mono">{formatVND(total + shipping)}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
