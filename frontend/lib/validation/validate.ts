import { ZodSchema } from "zod";

export type FieldErrors = Record<string, string[] | undefined>;

export function validateForm<T>(
  schema: ZodSchema<T>,
  values: unknown
): {
  success: boolean;
  data?: T;
  errors?: FieldErrors;
} {
  const result = schema.safeParse(values);

  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    };
  }

  return {
    success: true,
    data: result.data,
  };
}

export function validateRequest<T>(schema: ZodSchema<T>, payload: unknown): T {
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    throw {
      status: 400,
      error: "Invalid request payload",
      details: parsed.error.flatten().fieldErrors,
    };
  }

  return parsed.data;
}
