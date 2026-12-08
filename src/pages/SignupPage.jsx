import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context.js"

export default function SignupPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState("")

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setMessage("")

    try {
      const response = await fetch("http://127.0.0.1:8000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, password, confirm }),
      })
      const result = await response.json()

      if (response.ok && result.register) {
        login(username)
        navigate("/app/dashboard", { replace: true })
        return
      }

      setMessage(result.reason || "Could not create the account.")
    } catch {
      setMessage("Could not reach the registration API.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="mb-7 space-y-2 text-center">
        <p className="text-sm font-medium text-muted-foreground">Create an account</p>
        <h1 className="text-3xl font-bold tracking-tight">Sign up</h1>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label htmlFor="signup-name" className="text-sm font-medium">Name</label>
          <Input id="signup-name" value={name} onChange={(event) => setName(event.target.value)} required disabled={isSubmitting} />
        </div>
        <div className="space-y-2">
          <label htmlFor="signup-username" className="text-sm font-medium">Username</label>
          <Input id="signup-username" value={username} onChange={(event) => setUsername(event.target.value)} required disabled={isSubmitting} />
        </div>
        <div className="space-y-2">
          <label htmlFor="signup-password" className="text-sm font-medium">Password</label>
          <Input id="signup-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={isSubmitting} />
        </div>
        <div className="space-y-2">
          <label htmlFor="signup-confirm" className="text-sm font-medium">Confirm password</label>
          <Input id="signup-confirm" type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required disabled={isSubmitting} />
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Sign up"}
        </Button>
        {message && <p className="text-center text-sm text-destructive" role="alert">{message}</p>}
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-foreground underline-offset-4 hover:underline">Log in</Link>
      </p>
    </section>
  )
}
