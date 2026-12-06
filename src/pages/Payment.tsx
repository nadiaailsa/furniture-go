import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useCart } from "@/lib/cartStore";

declare global {
  interface Window {
    snap: any;
  }
}

const CART_STORAGE_KEY = "local_preview_cart";
const ORDERS_STORAGE_KEY = "local_preview_orders";
const SHIPPING_STORAGE_KEY = "local_preview_shipping";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

const PAYMENT_METHODS = [
  { id: "QRIS", label: "QRIS (GoPay, OVO, DANA, ShopeePay)", desc: "Scan kode QR instan" },
  { id: "BCA_VA", label: "BCA Virtual Account", desc: "Transfer otomatis via m-BCA / ATM" },
  { id: "MANDIRI_VA", label: "Mandiri Virtual Account", desc: "Transfer otomatis via Livin' by Mandiri" },
  { id: "BNI_VA", label: "BNI Virtual Account", desc: "Transfer otomatis via BNI Mobile" },
];

export default function Payment() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toggleRefresh } = useCart();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showGateway, setShowGateway] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS[0].id);

  useEffect(() => {
    const clientKey = import.meta.env.VITE_MIDTRANS_CLIENT_KEY;
    if (!clientKey) return;

    const existingScript = document.querySelector(
      'script[src="https://app.sandbox.midtrans.com/snap/snap.js"]'
    );
    if (existingScript) return;

    const script = document.createElement("script");
    script.src = "https://app.sandbox.midtrans.com/snap/snap.js";
    script.setAttribute("data-client-key", clientKey);
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const items: CartItem[] = raw ? JSON.parse(raw) : [];
      const normalized = items.map((item) => ({
        ...item,
        quantity: item.quantity || 1,
      }));
      setCart(normalized);

      const totalPrice = normalized.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      setTotal(totalPrice);
    } catch {
      setCart([]);
      setTotal(0);
    }
  }, []);

  const clearCart = () => {
    localStorage.removeItem(CART_STORAGE_KEY);
    setCart([]);
    setTotal(0);
    toggleRefresh();
  };

  const saveOrderToLocal = (
    orderId: string,
    paymentMethod: string,
    status: string,
    extraData?: Record<string, any>
  ) => {
    let shippingData = null;
    try {
      const rawShipping = localStorage.getItem(SHIPPING_STORAGE_KEY);
      shippingData = rawShipping ? JSON.parse(rawShipping) : null;
    } catch {
      shippingData = null;
    }

    const existingOrders = JSON.parse(
      localStorage.getItem(ORDERS_STORAGE_KEY) || "[]"
    );

    const newOrder = {
      id: orderId,
      user: user?.email || "guest@local.preview",
      items: cart,
      total,
      shipping: shippingData,
      paymentMethod,
      status,
      createdAt: new Date().toISOString(),
      ...extraData,
    };

    localStorage.setItem(
      ORDERS_STORAGE_KEY,
      JSON.stringify([newOrder, ...existingOrders])
    );
  };

  const handlePayClick = async () => {
    if (cart.length === 0) {
      return toast.error("Keranjang kosong.");
    }

    const clientKey = import.meta.env.VITE_MIDTRANS_CLIENT_KEY;
    if (!clientKey || !window.snap) {
      setShowGateway(true);
      return;
    }

    try {
      setLoading(true);
      const orderId = `ORDER-${Date.now()}`;

      const res = await fetch(
        "https://midtrans-dika-production.up.railway.app/api/create-transaction",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_id: orderId,
            gross_amount: total,
            name: user?.displayName || "Pelanggan",
            email: user?.email || "guest@local.preview",
            callback_urls: {
              finish: `${window.location.origin}/thanks`,
              pending: `${window.location.origin}/pending`,
              error: `${window.location.origin}/error`,
            },
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Respon server Midtrans tidak valid.");
      }

      const data = await res.json();
      if (!data.token) {
        throw new Error("Snap token tidak tersedia.");
      }

      window.snap.pay(data.token, {
        onSuccess: (result: any) => {
          saveOrderToLocal(orderId, "MIDTRANS", "sudah dibayar", {
            snap_result: result,
          });
          clearCart();
          toast.success("Pembayaran berhasil!");
          navigate("/thanks");
        },
        onPending: (result: any) => {
          saveOrderToLocal(orderId, "MIDTRANS", "menunggu konfirmasi", {
            snap_result: result,
          });
          clearCart();
          toast("Pembayaran sedang diproses...");
          navigate("/pending");
        },
        onError: () => {
          toast.error("Pembayaran gagal.");
          navigate("/error");
        },
        onClose: () => {
          toast("Kamu menutup popup pembayaran.");
        },
      });
    } catch {
      toast("Midtrans belum aktif di lokal, membuka pilihan pembayaran simulasi.");
      setShowGateway(true);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmLocalPayment = () => {
    try {
      setLoading(true);
      const orderId = `ORDER-${Date.now()}`;
      saveOrderToLocal(orderId, selectedMethod, "sudah dibayar");
      clearCart();
      setShowGateway(false);
      toast.success("Pembayaran berhasil! Pesanan tersimpan.");
      navigate("/thanks");
    } catch (err: any) {
      toast.error("Gagal memproses pembayaran: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Konfirmasi Pembayaran</h1>
      <p className="mb-4 font-bold">Total: Rp {total.toLocaleString()}</p>
      <Button className="w-full" onClick={handlePayClick} disabled={loading}>
        {loading ? "Memproses..." : "Bayar Sekarang"}
      </Button>

      {showGateway && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-5">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <p className="text-xs text-gray-500">Furniture.go Payment</p>
                <h2 className="text-lg font-bold">Pilih Metode Pembayaran</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGateway(false)}
                className="text-gray-400 hover:text-gray-700 text-sm"
              >
                Tutup
              </button>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg flex justify-between items-center">
              <span className="text-sm text-gray-600">Total Tagihan</span>
              <span className="font-bold text-green-600 text-lg">
                Rp {total.toLocaleString()}
              </span>
            </div>

            <div className="space-y-2">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition ${
                    selectedMethod === method.id
                      ? "border-green-600 bg-green-50/50"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={selectedMethod === method.id}
                    onChange={() => setSelectedMethod(method.id)}
                    className="mt-1"
                  />
                  <div>
                    <p className="font-medium text-sm">{method.label}</p>
                    <p className="text-xs text-gray-500">{method.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            <Button
              className="w-full"
              onClick={handleConfirmLocalPayment}
              disabled={loading}
            >
              {loading ? "Memverifikasi..." : "Konfirmasi & Bayar"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}