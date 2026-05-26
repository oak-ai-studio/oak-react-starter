"use client"

import { useEffect, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"

type Option = {
  id: string
  email: string
  name: string | null
}

type BrandOption = {
  id: string
  name: string
  ownerUserId: string
}

type DistributorAccessFormProps = {
  action: (formData: FormData) => void | Promise<void>
  distributors: Option[]
  clientUsers: Option[]
  brands: BrandOption[]
  defaultDistributorId?: string
  defaultClientUserId?: string
  defaultBrandScope?: "ALL" | "SELECTED"
  defaultSelectedBrandIds?: string[]
  submitLabel: string
}

export function DistributorAccessForm({
  action,
  distributors,
  clientUsers,
  brands,
  defaultDistributorId = distributors[0]?.id ?? "",
  defaultClientUserId = clientUsers[0]?.id ?? "",
  defaultBrandScope = "ALL",
  defaultSelectedBrandIds = [],
  submitLabel,
}: DistributorAccessFormProps) {
  const [distributorId, setDistributorId] = useState(defaultDistributorId)
  const [clientUserId, setClientUserId] = useState(defaultClientUserId)
  const [brandScope, setBrandScope] = useState<"ALL" | "SELECTED">(defaultBrandScope)
  const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>(
    defaultSelectedBrandIds,
  )

  const availableBrands = useMemo(
    () => brands.filter((brand) => brand.ownerUserId === clientUserId),
    [brands, clientUserId],
  )

  useEffect(() => {
    setSelectedBrandIds([])
  }, [clientUserId])

  function toggleBrand(brandId: string) {
    setSelectedBrandIds((current) =>
      current.includes(brandId)
        ? current.filter((id) => id !== brandId)
        : [...current, brandId],
    )
  }

  return (
    <form action={action} className="grid gap-4 rounded-md border p-4">
      <div className="grid gap-3 md:grid-cols-3">
        <label className="grid gap-2 text-sm">
          <span>Distributor</span>
          <select
            name="distributorId"
            value={distributorId}
            onChange={(event) => setDistributorId(event.target.value)}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm"
          >
            {distributors.map((distributor) => (
              <option key={distributor.id} value={distributor.id}>
                {distributor.email}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm">
          <span>User</span>
          <select
            name="clientUserId"
            value={clientUserId}
            onChange={(event) => setClientUserId(event.target.value)}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm"
          >
            {clientUsers.map((clientUser) => (
              <option key={clientUser.id} value={clientUser.id}>
                {clientUser.email}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm">
          <span>Brand scope</span>
          <select
            name="brandScope"
            value={brandScope}
            onChange={(event) =>
              setBrandScope(event.target.value === "SELECTED" ? "SELECTED" : "ALL")
            }
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm"
          >
            <option value="ALL">All brands</option>
            <option value="SELECTED">Selected brands</option>
          </select>
        </label>
      </div>

      {brandScope === "SELECTED" ? (
        <div className="grid gap-2">
          <span className="text-sm">Brands for this user</span>
          {availableBrands.length === 0 ? (
            <p className="text-sm text-muted-foreground">No brands for this user.</p>
          ) : (
            <div className="grid gap-2 md:grid-cols-2">
              {availableBrands.map((brand) => (
                <label
                  key={brand.id}
                  className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    name="brandIds"
                    value={brand.id}
                    checked={selectedBrandIds.includes(brand.id)}
                    onChange={() => toggleBrand(brand.id)}
                  />
                  <span className="min-w-0 truncate">{brand.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Selected user brands only apply when scope is set to Selected brands.
        </p>
        <Button
          type="submit"
          disabled={brandScope === "SELECTED" && selectedBrandIds.length === 0}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
