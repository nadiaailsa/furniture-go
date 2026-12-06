import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useNavigate, Link, useLocation } from "react-router-dom"
import { useAuth } from "@/context/auth"
import { toast } from "sonner"

interface LocalUser {
  email: string
  password: string
  username: string
  role: "buyer" | "admin"
}

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { setUser } = useAuth()

  const isAdminRoute = location.pathname.replace(/\/+$/, "").endsWith("/admin")
  const expectedRole: "admin" | "buyer" = isAdminRoute ? "admin" : "buyer"

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const usersKey = "local_preview_users"
      const savedUsers: LocalUser[] = JSON.parse(
        localStorage.getItem(usersKey) || "[]"
      )

      const defaultAccounts: LocalUser[] = [
        {
          email: "buyer@furniture.go",
          password: "123456",
          username: "Pembeli Demo",
          role: "buyer",
        },
        {
          email: "admin@furniture.go",
          password: "123456",
          username: "Admin Demo",
          role: "admin",
        },
      ]

      const allUsers = [...defaultAccounts, ...savedUsers]
      const matchedUser = allUsers.find(
        (u) => u.email === email && u.role === expectedRole
      )

      if (!matchedUser) {
        toast.error(
          isAdminRoute
            ? "Akun admin tidak ditemukan. Silakan daftar di /register/admin."
            : "Akun pembeli tidak ditemukan. Silakan daftar terlebih dahulu."
        )
        setLoading(false)
        return
      }

      if (matchedUser.password !== password) {
        toast.error("Password salah.")
        setLoading(false)
        return
      }

      setUser(
        matchedUser.email,
        matchedUser.username,
        matchedUser.role,
        matchedUser.username
      )

      toast.success(
        isAdminRoute ? "Login Admin berhasil!" : "Login berhasil!"
      )
      navigate(isAdminRoute ? "/admin" : "/")
    } catch {
      toast.error("Terjadi kesalahan saat login lokal.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-xl shadow space-y-4">
      <h1 className="text-2xl font-bold text-center">
        {isAdminRoute ? "Masuk Akun Admin" : "Masuk Akun"}
      </h1>
      <form onSubmit={handleLogin} className="space-y-4">
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Memproses..." : "Login"}
        </Button>
        <p className="text-sm text-center text-gray-600">
          Belum punya akun?{" "}
          <Link
            to={isAdminRoute ? "/register/admin" : "/register"}
            className="text-green-600 hover:underline"
          >
            Daftar di sini
          </Link>
        </p>
      </form>
    </div>
  )
}