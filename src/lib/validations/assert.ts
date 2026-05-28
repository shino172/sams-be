export class ValidationError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "ValidationError";
    this.status = status;
  }
}

export function ensureObject(value: unknown, message = "Dữ liệu gửi lên không hợp lệ.") {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ValidationError(message);
  }

  return value as Record<string, unknown>;
}

export function ensureString(
  value: unknown,
  field: string,
  message = `Vui lòng nhập ${field}`
) {
  if (typeof value !== "string" || !value.trim()) {
    throw new ValidationError(message);
  }

  return value.trim();
}

export function optionalString(value: unknown) {
  if (value == null || value === "") return null;
  if (typeof value !== "string") {
    throw new ValidationError("Dữ liệu chuỗi không hợp lệ.");
  }

  return value.trim();
}

export function optionalNumber(value: unknown, field: string) {
  if (value == null || value === "") return null;

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new ValidationError(`${field} phải là số hợp lệ.`);
  }

  return parsed;
}

export function ensureNumber(value: unknown, field: string) {
  const parsed = optionalNumber(value, field);
  if (parsed == null) {
    throw new ValidationError(`Vui lòng nhập ${field}.`);
  }

  return parsed;
}

export function optionalDate(value: unknown, field: string) {
  if (value == null || value === "") return null;
  if (typeof value !== "string") {
    throw new ValidationError(`${field} phải là chuỗi ngày hợp lệ.`);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError(`${field} không hợp lệ.`);
  }

  return parsed;
}

export function ensureDate(value: unknown, field: string) {
  const parsed = optionalDate(value, field);
  if (!parsed) {
    throw new ValidationError(`Vui lòng nhập ${field}.`);
  }

  return parsed;
}

export function optionalEnum<T extends string>(
  value: unknown,
  allowedValues: readonly T[],
  field: string
) {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !allowedValues.includes(value as T)) {
    throw new ValidationError(`${field} không hợp lệ.`);
  }

  return value as T;
}
