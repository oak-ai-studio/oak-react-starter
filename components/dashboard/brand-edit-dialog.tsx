"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

type BrandEditDialogProps = {
  brandId: string
  defaultName: string
  defaultSlug: string
  action: (formData: FormData) => Promise<{
    ok: boolean
    message?: string
  }>
}

export function BrandEditDialog({
  brandId,
  defaultName,
  defaultSlug,
  action,
}: BrandEditDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await action(formData)
      if (result.ok) {
        toast.success(result.message ?? "Brand updated")
        setOpen(false)
        return
      }

      toast.error(result.message ?? "Failed to update brand")
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        Edit
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit brand</DialogTitle>
          <DialogDescription>Update the brand name and slug.</DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} className="grid gap-3">
          <input type="hidden" name="brandId" value={brandId} />
          <input
            name="name"
            defaultValue={defaultName}
            placeholder="Brand name"
            className="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <input
            name="slug"
            defaultValue={defaultSlug}
            placeholder="brand-slug"
            className="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
