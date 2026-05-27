import type { CreateFieldInput } from "@/types/api";
import {
  ensureNumber,
  ensureObject,
  ensureString,
  optionalString,
} from "@/lib/validations/assert";

export function parseCreateFieldInput(payload: unknown): CreateFieldInput {
  const body = ensureObject(payload);

  return {
    farmerId: ensureString(body.farmerId, "farmerId"),
    name: ensureString(body.name, "name"),
    areaHa: ensureNumber(body.areaHa, "areaHa"),
    soilType: ensureString(body.soilType, "soilType"),
    locationNote: optionalString(body.locationNote),
    lat: ensureNumber(body.lat, "lat"),
    lng: ensureNumber(body.lng, "lng"),
    status: optionalString(body.status),
  };
}
