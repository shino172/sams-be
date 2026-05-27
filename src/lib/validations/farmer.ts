import type { CreateFarmerInput } from "@/types/api";
import {
  ensureObject,
  ensureString,
  optionalDate,
  optionalNumber,
  optionalString,
} from "@/lib/validations/assert";

export function parseCreateFarmerInput(payload: unknown): CreateFarmerInput {
  const body = ensureObject(payload);

  return {
    email: ensureString(body.email, "email"),
    password: ensureString(body.password, "password"),
    fullName: ensureString(body.fullName, "fullName"),
    phone: optionalString(body.phone),
    farmerCode: ensureString(body.farmerCode, "farmerCode"),
    address: ensureString(body.address, "address"),
    totalAreaHa: optionalNumber(body.totalAreaHa, "totalAreaHa"),
    joinedAt: optionalDate(body.joinedAt, "joinedAt"),
  };
}
