import { useEffect, useState } from 'react'
import { getProducts, createProduct, updateProduct, deleteProduct, type Product } from '../api'
import { GradeBadge } from '../components/GradeBadge'
import { BatteryBar } from '../components/BatteryBar'
import { formatVND } from '../utils/money'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Bắt buộc'),
  category: z.string().min(1, 'Bắt buộc'),
  grade: z.enum(['A', 'B', 'C', 'Parts']),
  battery: z.preprocess(
    (v) => (v === '' || v === null ? null : Number(v)),
    z.number().min(0).max(100).nullable()
  ),
  price: z.preprocess((v) => Number(v), z.number().min(1, 'Bắt buộc')),
  stock: z.preprocess((v) => Number(v), z.number().min(0)),
  description: z.string().min(1, 'Bắt buộc'),
  image: z.string().optional().nullable(),
})

type FormData = z.infer<typeof schema>

const CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien']
const CAT_LABELS: Record<string, string> = {
  laptop: 'Laptop',
  'dien-thoai': 'Điện thoại',
  'may-tinh-bang': 'Máy tính bảng',
  'phu-kien': 'Phụ kiện',
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div className="fixed inset-0 bg-midnight/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-sea-mist">
          <h2 className="font-sans font-bold text-midnight">{title}</h2>
          <button onClick={onClose} className="text-midnight/40 hover:text-midnight">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

const inputCls =
  'w-full px-4 py-2.5 rounded-xl bg-page border-0 font-sans text-sm text-midnight focus:outline-none focus:ring-2 focus:ring-sea-green'

function ProductForm({
  product,
  onDone,
}: {
  product?: Product
  onDone: () => void
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: product
      ? { ...product }
      : { grade: 'A', category: 'laptop', stock: 1, battery: null },
  })

  const category = watch('category')
  const isAccessory = category === 'phu-kien'

  async function onSubmit(data: FormData) {
    try {
      const payload = { ...data, battery: isAccessory ? null : data.battery }
      if (product) {
        await updateProduct(product.id, payload)
        toast.success('Đã cập nhật sản phẩm')
      } else {
        await createProduct(payload)
        toast.success('Đã thêm sản phẩm')
      }
      onDone()
    } catch {
      toast.error('Có lỗi xảy ra')
    }
  }

  function ErrMsg({ msg }: { msg?: string }) {
    return msg ? <p className="text-raspberry text-xs font-sans mt-0.5">{msg}</p> : null
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div>
        <label className="font-sans text-sm font-semibold text-midnight block mb-1">Tên sản phẩm</label>
        <input {...register('name')} className={inputCls} />
        <ErrMsg msg={errors.name?.message} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="font-sans text-sm font-semibold text-midnight block mb-1">Danh mục</label>
          <select {...register('category')} className={inputCls}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{CAT_LABELS[c]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="font-sans text-sm font-semibold text-midnight block mb-1">Hạng</label>
          <select {...register('grade')} className={inputCls}>
            {(['A', 'B', 'C', 'Parts'] as const).map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="font-sans text-sm font-semibold text-midnight block mb-1">Giá (₫)</label>
          <input {...register('price')} type="number" className={inputCls} />
          <ErrMsg msg={errors.price?.message} />
        </div>
        <div>
          <label className="font-sans text-sm font-semibold text-midnight block mb-1">Tồn kho</label>
          <input {...register('stock')} type="number" min="0" className={inputCls} />
        </div>
      </div>

      {!isAccessory && (
        <div>
          <label className="font-sans text-sm font-semibold text-midnight block mb-1">Pin (%)</label>
          <input {...register('battery')} type="number" min="0" max="100" className={inputCls} />
          <ErrMsg msg={errors.battery?.message as string | undefined} />
        </div>
      )}

      <div>
        <label className="font-sans text-sm font-semibold text-midnight block mb-1">Mô tả</label>
        <textarea {...register('description')} rows={3} className={inputCls} />
        <ErrMsg msg={errors.description?.message} />
      </div>

      <div>
        <label className="font-sans text-sm font-semibold text-midnight block mb-1">Ảnh (đường dẫn tương đối từ seed/)</label>
        <input {...register('image')} placeholder="images/ten-anh.jpg" className={inputCls} />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-sea-green text-midnight font-sans font-semibold py-3 rounded-xl hover:bg-sea-green-dark transition-colors disabled:opacity-60"
      >
        {isSubmitting ? 'Đang lưu...' : product ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
      </button>
    </form>
  )
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [editing, setEditing] = useState<Product | null | 'new'>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    getProducts()
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function handleDelete() {
    if (!deleting) return
    try {
      await deleteProduct(deleting.id)
      toast.success(`Đã xoá ${deleting.name}`)
      setDeleting(null)
      load()
    } catch {
      toast.error('Không thể xoá sản phẩm')
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-sans font-bold text-xl text-midnight">Quản lý sản phẩm</h1>
        <button
          onClick={() => setEditing('new')}
          className="flex items-center gap-2 bg-sea-green text-midnight font-sans font-semibold px-4 py-2.5 rounded-xl hover:bg-sea-green-dark transition-colors"
        >
          <Plus className="w-4 h-4" /> Thêm sản phẩm
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-midnight/40 font-sans">Đang tải...</div>
      ) : (
        <div className="bg-white rounded-2xl overflow-hidden">
          <table className="w-full text-sm font-sans">
            <thead className="bg-page text-midnight/60 text-xs uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Sản phẩm</th>
                <th className="px-4 py-3 text-left">Danh mục</th>
                <th className="px-4 py-3 text-left">Hạng</th>
                <th className="px-4 py-3 text-left">Pin</th>
                <th className="px-4 py-3 text-right">Giá</th>
                <th className="px-4 py-3 text-right">Tồn kho</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sea-mist/40">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-page/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-page shrink-0">
                        {p.image ? (
                          <img src={`/images/${p.image.replace('images/', '')}`} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-lg">📦</div>
                        )}
                      </div>
                      <span className="font-semibold text-midnight">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-midnight/60">{CAT_LABELS[p.category] || p.category}</td>
                  <td className="px-4 py-3"><GradeBadge grade={p.grade} /></td>
                  <td className="px-4 py-3 w-32"><BatteryBar battery={p.battery} /></td>
                  <td className="px-4 py-3 text-right font-mono text-midnight">{formatVND(p.price)}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    <span className={p.stock === 0 ? 'text-raspberry font-semibold' : p.stock <= 3 ? 'text-marigold-dark font-semibold' : 'text-midnight'}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => setEditing(p)} className="p-1.5 text-midnight/40 hover:text-cerulean transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleting(p)} className="p-1.5 text-midnight/40 hover:text-raspberry transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <Modal
          title={editing === 'new' ? 'Thêm sản phẩm' : 'Chỉnh sửa sản phẩm'}
          onClose={() => setEditing(null)}
        >
          <ProductForm
            product={editing === 'new' ? undefined : editing}
            onDone={() => { setEditing(null); load() }}
          />
        </Modal>
      )}

      {deleting && (
        <Modal title="Xác nhận xoá" onClose={() => setDeleting(null)}>
          <p className="font-sans text-midnight mb-6">
            Xoá sản phẩm <strong>{deleting.name}</strong>? Thao tác này không thể hoàn tác.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setDeleting(null)}
              className="flex-1 bg-page text-midnight font-sans font-semibold py-2.5 rounded-xl hover:bg-sea-mist transition-colors"
            >
              Huỷ
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 bg-raspberry text-white font-sans font-semibold py-2.5 rounded-xl hover:opacity-90 transition-opacity"
            >
              Xoá
            </button>
          </div>
        </Modal>
      )}
    </main>
  )
}
