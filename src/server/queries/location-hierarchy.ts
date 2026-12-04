import { geographicLocationsCollection } from "@/server/domain/collections";
import type { GeographicLocation } from "@/server/domain/types";
import { buildWardOptions as buildWardOptionsPure } from "@/lib/location";
import provincesData from "../../../data/locations/processed/provinces.json";
import districtsData from "../../../data/locations/processed/districts.json";
import localGovernmentsData from "../../../data/locations/processed/local-governments.json";

export { locationLabel } from "@/lib/location";

export interface LocationNode {
  id: string;
  name: string;
  nameEnglish: string | null;
  wardCount: number | null;
}

const PROVINCE_ORDER = new Map<string, number>(provincesData.map((p) => [p.id, p.sourceCode]));

const ENGLISH_NAME_FALLBACK = new Map<string, string>([
  ...provincesData.map((p) => [p.id, p.nameEnglish] as const),
  ...districtsData.map((d) => [d.id, d.nameEnglish] as const),
  ...localGovernmentsData.flatMap((l) => (l.nameEnglish ? ([[l.id, l.nameEnglish]] as const) : [])),
]);

// Known upstream typo in pre-existing Firestore district docs from earlier M6 imports.
const ENGLISH_NAME_OVERRIDES = new Map<string, string>([
  ["district-gandaki-nawalparari-east", "Nawalparasi East"],
]);

function resolveEnglishName(id: string, nameEnglish: string | null): string | null {
  return ENGLISH_NAME_OVERRIDES.get(id) ?? nameEnglish ?? ENGLISH_NAME_FALLBACK.get(id) ?? null;
}

function toNode(loc: GeographicLocation): LocationNode {
  return {
    id: loc.id,
    name: loc.name,
    nameEnglish: resolveEnglishName(loc.id, loc.nameEnglish),
    wardCount: loc.wardCount,
  };
}

function sortByEnglishLabel(a: LocationNode, b: LocationNode): number {
  return (a.nameEnglish ?? a.name).localeCompare(b.nameEnglish ?? b.name, "en");
}

export async function getProvinces(): Promise<LocationNode[]> {
  const snap = await geographicLocationsCollection().where("level", "==", "PROVINCE").get();
  return snap.docs
    .map((d) => toNode(d.data()))
    .sort((a, b) => (PROVINCE_ORDER.get(a.id) ?? 99) - (PROVINCE_ORDER.get(b.id) ?? 99) || sortByEnglishLabel(a, b));
}

export async function getDistrictsForProvince(provinceId: string): Promise<LocationNode[]> {
  const snap = await geographicLocationsCollection()
    .where("level", "==", "DISTRICT")
    .where("parentLocationId", "==", provinceId)
    .get();
  return snap.docs.map((d) => toNode(d.data())).sort(sortByEnglishLabel);
}

export async function getAllDistricts(): Promise<LocationNode[]> {
  const snap = await geographicLocationsCollection().where("level", "==", "DISTRICT").get();
  return snap.docs.map((d) => toNode(d.data())).sort(sortByEnglishLabel);
}

export async function getLocalGovernmentsForDistrict(districtId: string): Promise<LocationNode[]> {
  const snap = await geographicLocationsCollection()
    .where("level", "==", "LOCAL_GOVERNMENT")
    .where("parentLocationId", "==", districtId)
    .get();
  return snap.docs.map((d) => toNode(d.data())).sort(sortByEnglishLabel);
}

/** Ward IDs/numbers are derived deterministically from the local government — no query needed. */
export function buildWardOptions(localGovernmentId: string, wardCount: number): LocationNode[] {
  return buildWardOptionsPure(localGovernmentId, wardCount).map(({ id, wardNumber }) => ({
    id,
    name: `वडा ${wardNumber}`,
    nameEnglish: `Ward ${wardNumber}`,
    wardCount: null,
  }));
}

export async function getWardById(wardId: string): Promise<GeographicLocation | null> {
  const snap = await geographicLocationsCollection().doc(wardId).get();
  if (!snap.exists) return null;
  const data = snap.data()!;
  return { ...data, nameEnglish: resolveEnglishName(data.id, data.nameEnglish) };
}

/** Walks WARD -> LOCAL_GOVERNMENT -> DISTRICT -> PROVINCE, for display/branch-routing. */
export async function getLocationAncestry(locationId: string): Promise<GeographicLocation[]> {
  const chain: GeographicLocation[] = [];
  let current = await geographicLocationsCollection().doc(locationId).get();
  while (current.exists) {
    const data = current.data()!;
    chain.push({ ...data, nameEnglish: resolveEnglishName(data.id, data.nameEnglish) });
    if (!data.parentLocationId) break;
    current = await geographicLocationsCollection().doc(data.parentLocationId).get();
  }
  return chain; // [ward, localGovernment, district, province]
}
