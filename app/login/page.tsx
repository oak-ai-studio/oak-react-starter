import { redirect } from "next/navigation"

import { signInWithPassword } from "@/lib/auth/service"
import { getCurrentSession } from "@/lib/auth/session"

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getCurrentSession()
  if (session) {
    redirect("/")
  }

  const params = await searchParams
  const next = params.next?.startsWith("/") ? params.next : "/"

  async function loginAction(formData: FormData) {
    "use server"

    const email = String(formData.get("email") ?? "")
    const password = String(formData.get("password") ?? "")

    const user = await signInWithPassword({ email, password })
    if (!user) {
      redirect("/login?error=1")
    }

    redirect(next)
  }

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md items-center px-6">
      <form
        action={loginAction}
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
