import { useEffect, useState } from "react"
import { dummyProducts } from "@/data/products"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

const PRODUCTS_STORAGE_KEY = "local_preview_products"
const ORDERS_STORAGE_KEY = "local_preview_orders"

interface AdminProduct {
  id: string
  name: string
  category: string
  price: number
  description: string
  image: string
}

interface OrderItem {
  id?: string
  name: string
  quantity: number
  price: number
  image?: string
}

interface ShippingInfo {
  name?: string
  phone?: string
  address?: string
  city?: string
  postalCode?: string
}

interface AdminOrder {
  id: string
  user?: string
  items: OrderItem[]
  total: number
  shipping?: ShippingInfo | null
  paymentMethod?: string
  status?: string
  createdAt?: string
}

export default function AdminDashboard() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    description: "",
    image: "",
  })
  const [editingId, setEditingId] = useState<string | null>(null)

  const loadProducts = (): AdminProduct[] => {
    try {
      const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY)
      if (raw) {
        return JSON.parse(raw) as AdminProduct[]
      }
      const initial = dummyProducts.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        price: item.price,
        description: item.description,
        image: item.image,
      }))
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(initial))
      return initial
    } catch {
      return dummyProducts
    }
  }

  const loadOrders = (): AdminOrder[] => {
    try {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY)
      return raw ? (JSON.parse(raw) as AdminOrder[]) : []
    } catch {
      return []
    }
  }

  const saveProducts = (nextProducts: AdminProduct[]) => {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(nextProducts))
    setProducts(nextProducts)
  }

  const saveOrders = (nextOrders: AdminOrder[]) => {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders))
    setOrders(nextOrders)
  }

  useEffect(() => {
    setProducts(loadProducts())
    setOrders(loadOrders())
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const { name, category, price, description, image } = form
    if (!name || !category || !price || isNaN(Number(price))) {
      toast.error("Nama, kategori, dan harga harus diisi dengan benar.")
      return
    }

    const priceValue = parseFloat(price)

    try {
      if (editingId) {
        const updated = products.map((item) =>
          item.id === editingId
            ? { ...item, name, category, price: priceValue, description, image }
            : item
        )
        saveProducts(updated)
        toast.success("Produk berhasil diupdate (preview lokal)!")
      } else {
        const newProduct: AdminProduct = {
          id: `prod-${Date.now()}`,
          name,
          category,
          price: priceValue,
          description,
          image,
        }
        saveProducts([newProduct, ...products])
        toast.success("Produk berhasil ditambahkan (preview lokal)!")
      }

      setForm({ name: "", category: "", price: "", description: "", image: "" })
      setEditingId(null)
    } catch (err) {
      console.error(err)
      toast.error("Gagal menyimpan produk.")
    }
  }

  const handleEdit = (product: AdminProduct) => {
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      description: product.description,
      image: product.image,
    })
    setEditingId(product.id)
  }

  const handleDelete = (id: string) => {
    if (!confirm("Yakin ingin menghapus produk ini?")) return
    const filtered = products.filter((item) => item.id !== id)
    saveProducts(filtered)
    if (editingId === id) {
      setEditingId(null)
      setForm({ name: "", category: "", price: "", description: "", image: "" })
    }
    toast.success("Produk dihapus (preview lokal).")
  }

  const handleStatusChange = (orderId: string, nextStatus: string) => {
    const updated = orders.map((order) =>
      order.id === orderId ? { ...order, status: nextStatus } : order
    )
    saveOrders(updated)
    toast.success(`Status pesanan ${orderId} diubah menjadi "${nextStatus}".`)
  }

  const formatDate = (dateValue?: string) => {
    if (!dateValue) return "-"
    const date = new Date(dateValue)
    if (Number.isNaN(date.getTime())) return "-"
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
  }

  return (
    <div className="max-w-5xl mx-auto mt-10 p-4 space-y-12">
      <section>
        <h1 className="text-3xl font-bold mb-4">Dashboard Admin - Produk</h1>

        {/* Form */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Input
            placeholder="Nama Produk"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder="Kategori"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          />
          <Input
            placeholder="Harga"
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
          <Input
            placeholder="Gambar (URL)"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />
          <Input
            placeholder="Deskripsi"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <Button type="submit" className="col-span-full">
            {editingId ? "Update Produk" : "Tambah Produk"}
          </Button>
        </form>

        {/* Table Produk */}
        <div className="overflow-x-auto">
          <table className="w-full border text-sm text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">Nama</th>
                <th className="p-2 border">Kategori</th>
                <th className="p-2 border">Harga</th>
                <th className="p-2 border">Deskripsi</th>
                <th className="p-2 border">Gambar</th>
                <th className="p-2 border">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="border p-2">{p.name}</td>
                  <td className="border p-2">{p.category}</td>
                  <td className="border p-2">Rp {Number(p.price).toLocaleString()}</td>
                  <td className="border p-2">{p.description}</td>
                  <td className="border p-2">
                    {p.image && <img src={p.image} alt={p.name} className="w-12 h-12 object-cover" />}
                  </td>
                  <td className="border p-2 flex gap-2">
                    <Button variant="outline" onClick={() => handleEdit(p)}>Edit</Button>
                    <Button variant="destructive" onClick={() => handleDelete(p.id)}>Hapus</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Daftar Pesanan Masuk */}
      <section className="border-t pt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Daftar Pesanan Masuk</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setOrders(loadOrders())
              toast.success("Daftar pesanan diperbarui.")
            }}
          >
            Refresh Pesanan
          </Button>
        </div>

        {orders.length === 0 ? (
          <p className="text-gray-500">Belum ada pesanan masuk pada preview lokal.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="border rounded-lg p-4 space-y-3 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
                  <div>
                    <span className="font-semibold text-gray-900">ID: {order.id}</span>
                    {order.user && <span className="ml-3">Pembeli: {order.user}</span>}
                  </div>
                  <span>{formatDate(order.createdAt)}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-block text-xs font-medium text-white bg-blue-600 px-2.5 py-1 rounded">
                    Status: {order.status || "diproses"}
                  </span>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(order.id, "diproses")}
                    >
                      Tandai Diproses
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(order.id, "dikirim")}
                    >
                      Tandai Dikirim
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(order.id, "selesai")}
                    >
                      Tandai Selesai
                    </Button>
                  </div>
                </div>

                {order.shipping && (
                  <div className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded">
                    <p className="font-medium text-gray-800">
                      Tujuan: {order.shipping.name || "-"} ({order.shipping.phone || "-"})
                    </p>
                    <p>
                      {order.shipping.address || "-"}, {order.shipping.city || "-"} {order.shipping.postalCode || ""}
                    </p>
                  </div>
                )}

                <ul className="divide-y text-sm">
                  {order.items?.map((item, idx) => (
                    <li key={`${order.id}-${idx}`} className="py-2 flex items-center justify-between">
                      <span>
                        {item.name} x{item.quantity}
                      </span>
                      <span className="font-medium">
                        Rp {(item.price * item.quantity).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="text-right font-bold text-green-600 border-t pt-2">
                  Total: Rp {Number(order.total || 0).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}