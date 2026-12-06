import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cartStore"
import { toast } from "sonner"
import { dummyProducts } from "@/data/products"

interface Product {
  id: string
  name: string
  category: string
  price: number
  image: string
  description: string
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const { toggleRefresh } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    if (!id) {
      setProduct(null)
      setRelatedProducts([])
      setLoading(false)
      return
    }

    const foundProduct = dummyProducts.find((item) => item.id === id) || null
    setProduct(foundProduct)

    if (foundProduct) {
      const relItems = dummyProducts
        .filter(
          (item) =>
            item.category === foundProduct.category && item.id !== foundProduct.id
        )
        .slice(0, 4)
      setRelatedProducts(relItems)
    } else {
      setRelatedProducts([])
    }

    setLoading(false)
  }, [id])

  const handleAddToCart = () => {
    if (!product) return

    try {
      const storageKey = "local_preview_cart"
      const currentCart: Array<{
        id: string
        name: string
        price: number
        image: string
        quantity: number
      }> = JSON.parse(localStorage.getItem(storageKey) || "[]")

      const existingIndex = currentCart.findIndex((item) => item.id === product.id)
      if (existingIndex >= 0) {
        currentCart[existingIndex].quantity += 1
      } else {
        currentCart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: 1,
        })
      }

      localStorage.setItem(storageKey, JSON.stringify(currentCart))
      toggleRefresh()
      toast.success("Produk ditambahkan ke keranjang (preview lokal)!")
    } catch (err: any) {
      toast.error("Gagal menambahkan: " + err.message)
    }
  }

  if (loading) return <div className="p-6 text-center">Loading...</div>
  if (!product)
    return (
      <div className="p-6 text-center text-red-500">Produk tidak ditemukan.</div>
    )

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-auto object-cover rounded"
        />
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <p className="text-muted-foreground">Kategori: {product.category}</p>
          <p className="text-lg text-green-600 font-semibold">
            Rp {product.price.toLocaleString()}
          </p>
          <p className="text-sm text-gray-600 whitespace-pre-line">
            {product.description}
          </p>
          <Button className="w-full md:w-auto" onClick={handleAddToCart}>
            Tambah ke Keranjang
          </Button>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-4">Produk Lainnya</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {relatedProducts.map((item) => (
              <div
                key={item.id}
                className="border rounded p-4 hover:shadow transition cursor-pointer"
                onClick={() => navigate(`/product/${item.id}`)}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-48 object-contain rounded bg-white"
                />
                <h3 className="text-lg font-semibold">{item.name}</h3>
                <p className="text-sm text-gray-500">{item.category}</p>
                <p className="text-green-600 font-bold">
                  Rp {item.price.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}