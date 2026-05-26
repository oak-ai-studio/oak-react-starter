import { redirect } from "next/navigation"

import { signInWithPassword } from "@/lib/auth/service"
import { getCurrentSession } from "@/lib/auth/session"
import { LoginForm } from "@/components/login/login-form"

type LoginPageProps = {
  searchParams: Promise<{ next?: string; error?: string }>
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
      redirect(
        `/login?error=invalid_credentials&next=${encodeURIComponent(next)}`,
      )
    }

    redirect(next)
  }

  return <LoginForm action={loginAction} next={next} error={params.error} />
}
