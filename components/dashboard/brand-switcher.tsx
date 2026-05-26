"use client"

import { Building2Icon, CheckIcon, ChevronDownIcon, Settings2Icon } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState, useTransition } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type BrandOption = {
  id: string
  name: string
}

type BrandSwitcherProps = {
  brands: BrandOption[]
  activeBrandId: string | undefined
}

export function BrandSwitcher({
  brands,
  activeBrandId,
}: BrandSwitcherProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [pendingBrandId, setPendingBrandId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const activeBrand = brands.find((brand) => brand.id === activeBrandId)

  async function handleSwitch(brandId: string) {
    if (brandId === activeBrandId) return
    setPendingBrandId(brandId)

    try {
      const response = await fetch("/api/brands/switch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brandId }),
      })

      if (!response.ok) {
        return
      }

      startTransition(() => {
        router.refresh()
      })
    } finally {
      setPendingBrandId(null)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            className="h-auto w-full justify-between px-3 py-2"
            disabled={isPending}
          />
        }
      >
        <span className="flex min-w-0 items-center gap-2 text-left">
          <Building2Icon data-icon="inline-start" />
          <span className="min-w-0">
            <span className="block text-xs text-muted-foreground">Brand Workspace</span>
            <span className="block truncate font-medium">
              {activeBrand?.name ?? "Select Brand"}
            </span>
          </span>
        </span>
        <ChevronDownIcon data-icon="inline-end" />
      </DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={6}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Switch Workspace</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {brands.map((brand) => (
            <DropdownMenuItem
              key={brand.id}
              onClick={() => {
                void handleSwitch(brand.id)
              }}
            >
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <span className="truncate">{brand.name}</span>
              </span>
              {brand.id === (pendingBrandId ?? activeBrandId) ? (
                <CheckIcon className="ml-auto size-4" />
              ) : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            render={
              <Link
                href="/brands"
                className={pathname === "/brands" ? "font-medium" : undefined}
              />
            }
          >
            <Settings2Icon />
            Manage Brands
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
