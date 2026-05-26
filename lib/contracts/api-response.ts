import { z } from "zod"

import { errorCodeSchema, type ErrorCode } from "@/lib/contracts/error-codes"

export const apiMetaSchema = z.object({
  requestId: z.string(),
  timestamp: z.string(),
  brandId: z.string().optional(),
})

export const apiErrorDetailSchema = z.object({
  field: z.string().optional(),
  message: z.string(),
})

export const apiErrorSchema = z.object({
  code: errorCodeSchema,
  message: z.string(),
  details: z.array(apiErrorDetailSchema).optional(),
})

export function makeApiSuccessSchema<TData extends z.ZodTypeAny>(dataSchema: TData) {
  return z.object({
    ok: z.literal(true),
    data: dataSchema,
    meta: apiMetaSchema,
  })
}

export const apiErrorResponseSchema = z.object({
  ok: z.literal(false),
  error: apiErrorSchema,
  meta: apiMetaSchema,
})

export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>

export type ApiSuccessResponse<TData> = {
  ok: true
  data: TData
  meta: z.infer<typeof apiMetaSchema>
}

export type ApiResponse<TData> = ApiSuccessResponse<TData> | ApiErrorResponse

export type ApiErrorInput = {
  code: ErrorCode
  message: string
  details?: Array<{ field?: string; message: string }>
}

