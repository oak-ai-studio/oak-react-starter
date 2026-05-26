"use client"

import { useEffect } from "react"
import { toast } from "sonner"

type LoginFormProps = {
  action: (formData: FormData) => void | Promise<void>
  next: string
  error?: string
}

export function LoginForm({ action, next, error }: LoginFormProps) {
  useEffect(() => {
    if (error === "invalid_credentials") {
      toast.error("Invalid email or password")
    }
  }, [error])

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md items-center px-6">
      <form
        action={action}
        className="w-full space-y-4 rounded-xl border bg-card p-6"
      >
        <div>
          <h1 className="text-xl font-semibold">Sign in</h1>
          <p className="text-sm text-muted-foreground">
            Login to OAK AEO dashboard
          </p>
        </div>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Email</span>
          <input
            name="email"
            type="email"
            required
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Password</span>
          <input
            name="password"
            type="password"
            required
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          />
        </label>
        <input type="hidden" name="next" value={next} />
        <button
          type="submit"
          className="w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          Sign in
        </button>
      </form>
    </main>
  )
}
