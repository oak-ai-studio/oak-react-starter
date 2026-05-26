"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type UserAdminFormProps = {
  action: (formData: FormData) => void | Promise<void>
  userId?: string
  email?: string
  name?: string | null
  role?: "USER" | "DISTRIBUTOR" | "ADMIN"
  status?: "ACTIVE" | "DISABLED"
  brandCreateLimit?: number
  submitLabel: string
}

export function UserAdminForm({
  action,
  userId,
  email,
  name,
  role = "USER",
  status = "ACTIVE",
  brandCreateLimit = 3,
  submitLabel,
}: UserAdminFormProps) {
  return (
    <form action={action} className="grid gap-4">
      {userId ? <input type="hidden" name="userId" value={userId} /> : null}
      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-2 text-sm">
          <span>Email</span>
          <Input name="email" defaultValue={email} required />
        </label>
        <label className="grid gap-2 text-sm">
          <span>Name</span>
          <Input name="name" defaultValue={name ?? ""} />
        </label>
        <label className="grid gap-2 text-sm">
          <span>Role</span>
          <select
            name="role"
            defaultValue={role}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm"
          >
            <option value="USER">User</option>
            <option value="DISTRIBUTOR">Distributor</option>
            <option value="ADMIN">Admin</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm">
          <span>Status</span>
          <select
            name="status"
            defaultValue={status}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm"
          >
            <option value="ACTIVE">Active</option>
            <option value="DISABLED">Disabled</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm">
          <span>Brand limit</span>
          <Input name="brandCreateLimit" type="number" min="0" defaultValue={brandCreateLimit} />
        </label>
      </div>
      <div className="flex justify-end">
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  )
}
