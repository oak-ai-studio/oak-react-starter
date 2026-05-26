"use client"

import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

type BrandCreateDialogProps = {
  action: (formData: FormData) => void | Promise<void>
}

export function BrandCreateDialog({ action }: BrandCreateDialogProps) {
  return (
    <Dialog>
      <DialogTrigger render={<Button className="gap-2" />}>
        <PlusIcon data-icon="inline-start" />
        Create Brand
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create brand</DialogTitle>
          <DialogDescription>
            Create a new brand workspace.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="grid gap-3">
          <Input name="name" placeholder="Brand name" required />
          <Input name="slug" placeholder="brand-slug" required />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              Cancel
            </DialogClose>
            <Button type="submit">Create</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

