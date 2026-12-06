import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "@/context/auth"
import { toast } from "sonner"

export default function Register() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [username, setUsername] = useState("")
  const [loading, setLoading] = useState(false)
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const isAdminRoute = location.pathname.replace(/\/+$/, "").endsWith("/admin")
  const role: "admin" | "buyer" = isAdminRoute ? "admin" : "buyer"

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const usersKey = "local_preview_users"
      const savedUsers: Array<{
        email: string
        password: string
        username: string
        role: "buyer" | "admin"
      }> = JSON.parse(localStorage.getItem(usersKey) || "[]")

      if (savedUsers.some((u) => u.email === email && u.role === role)) {
        toast.error(`Email sudah terdaftar sebagai ${role}.`)
        setLoading(false)
        return
      }

      savedUsers.push({ email, password, username, role })
      localStorage.setItem(usersKey, JSON.stringify(savedUsers))

      setUser(email, username, role, username)

      toast.success(
        isAdminRoute ? "Registrasi Admin berhasil!" : "Registrasi berhasil!"
      )
      navigate(isAdminRoute ? "/admin" : "/")
    } catch (err: any) {
      toast.error("Registrasi gagal: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-xl shadow space-y-4">
      <h1 className="text-2xl font-bold text-center">
        {isAdminRoute ? "Daftar Akun Admin" : "Daftar Akun"}
      </h1>
      <form onSubmit={handleRegister} className="space-y-4">
        <Input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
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
          {loading ? "Mendaftarkan..." : "Register"}
        </Button>
        <p className="text-sm text-center text-gray-600">
          Sudah punya akun?{" "}
          <Link
            to={isAdminRoute ? "/login/admin" : "/login"}
            className="text-green-600 hover:underline"
          >
            Login di sini
          </Link>
        </p>
      </form>
    </div>
  )
}