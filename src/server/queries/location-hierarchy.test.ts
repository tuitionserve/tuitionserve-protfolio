import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GeographicLocation } from "@/server/domain/types";

const { locationsWhereMock, locationsDocMock } = vi.hoisted(() => ({
  locationsWhereMock: vi.fn(),
  locationsDocMock: vi.fn(),
}));

vi.mock("@/server/domain/collections", () => ({
  geographicLocationsCollection: () => ({
    where: locationsWhereMock,
    doc: locationsDocMock,
  }),
}));

import { locationLabel } from "@/lib/location";
import {
  getAllDistricts,
  getDistrictsForProvince,
  getLocalGovernmentsForDistrict,
  getLocationAncestry,
  getProvinces,
} from "./location-hierarchy";

function makeLoc(partial: Partial<GeographicLocation> & Pick<GeographicLocation, "id" | "level" | "name">): GeographicLocation {
  return {
    nameEnglish: null,
    parentLocationId: null,
    localGovernmentType: null,
    wardCount: null,
    wardNumber: null,
    postalCode: null,
    ...partial,
  };
}

describe("location-hierarchy ordering and English name enrichment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("orders provinces strictly 1 to 7 (Koshi first through Sudurpashchim last)", async () => {
    const shuffled = [
      makeLoc({ id: "province-karnali", level: "PROVINCE", name: "कर्णाली प्रदेश", nameEnglish: "Karnali Pradesh" }),
      makeLoc({ id: "province-sudurpashchim", level: "PROVINCE", name: "सुदूरपश्चिम प्रदेश", nameEnglish: "Sudurpashchim Pradesh" }),
      makeLoc({ id: "province-bagmati", level: "PROVINCE", name: "बागमती प्रदेश", nameEnglish: "Bagmati Pradesh" }),
      makeLoc({ id: "province-madhesh", level: "PROVINCE", name: "मधेश प्रदेश", nameEnglish: "Madhesh Pradesh" }),
      makeLoc({ id: "province-lumbini", level: "PROVINCE", name: "लुम्बिनी प्रदेश", nameEnglish: "Lumbini Pradesh" }),
      makeLoc({ id: "province-koshi", level: "PROVINCE", name: "कोशी प्रदेश", nameEnglish: "Koshi Pradesh" }),
      makeLoc({ id: "province-gandaki", level: "PROVINCE", name: "गण्डकी प्रदेश", nameEnglish: "Gandaki Pradesh" }),
    ];

    locationsWhereMock.mockReturnValue({
      get: vi.fn().mockResolvedValue({
        docs: shuffled.map((doc) => ({ id: doc.id, data: () => doc })),
      }),
    });

    const provinces = await getProvinces();
    expect(provinces.map((p) => p.id)).toEqual([
      "province-koshi",
      "province-madhesh",
      "province-bagmati",
      "province-gandaki",
      "province-lumbini",
      "province-karnali",
      "province-sudurpashchim",
    ]);
    expect(provinces.map(locationLabel)).toEqual([
      "Koshi Pradesh (कोशी प्रदेश)",
      "Madhesh Pradesh (मधेश प्रदेश)",
      "Bagmati Pradesh (बागमती प्रदेश)",
      "Gandaki Pradesh (गण्डकी प्रदेश)",
      "Lumbini Pradesh (लुम्बिनी प्रदेश)",
      "Karnali Pradesh (कर्णाली प्रदेश)",
      "Sudurpashchim Pradesh (सुदूरपश्चिम प्रदेश)",
    ]);
  });

  it("backfills missing nameEnglish on local governments and sorts by English label", async () => {
    const docs = [
      makeLoc({
        id: "lg-30608",
        level: "LOCAL_GOVERNMENT",
        name: "काठमाण्डौ महानगरपालिका",
        nameEnglish: null,
        parentLocationId: "district-bagmati-kathmandu",
        localGovernmentType: "METROPOLITAN_CITY",
        wardCount: 32,
      }),
      makeLoc({
        id: "lg-30606",
        level: "LOCAL_GOVERNMENT",
        name: "बुढानिलकण्ठ नगरपालिका",
        nameEnglish: "Budhanilkantha",
        parentLocationId: "district-bagmati-kathmandu",
        localGovernmentType: "MUNICIPALITY",
        wardCount: 13,
      }),
      makeLoc({
        id: "lg-50408",
        level: "LOCAL_GOVERNMENT",
        name: "धुर्कोट गाउँपालिका",
        nameEnglish: null,
        parentLocationId: "district-lumbini-gulmi",
        localGovernmentType: "RURAL_MUNICIPALITY",
        wardCount: 7,
      }),
    ];

    locationsWhereMock.mockReturnValue({
      where: vi.fn().mockReturnValue({
        get: vi.fn().mockResolvedValue({
          docs: docs.map((doc) => ({ id: doc.id, data: () => doc })),
        }),
      }),
    });

    const list = await getLocalGovernmentsForDistrict("district-bagmati-kathmandu");
    expect(list.map((l) => l.nameEnglish)).toEqual(["Budhanilkantha", "Dhurkot", "Kathmandu"]);
    expect(locationLabel(list[2]!)).toBe("Kathmandu (काठमाण्डौ महानगरपालिका)");
  });

  it("corrects the Nawalparasi East district display spelling and sorts districts alphabetically in English", async () => {
    const docs = [
      makeLoc({ id: "district-gandaki-tanahu", level: "DISTRICT", name: "तनहुँ", nameEnglish: "Tanahu" }),
      makeLoc({ id: "district-gandaki-nawalparari-east", level: "DISTRICT", name: "नवलपरासी पूर्व", nameEnglish: "Nawalparari East" }),
      makeLoc({ id: "district-gandaki-kaski", level: "DISTRICT", name: "कास्की", nameEnglish: "Kaski" }),
    ];

    locationsWhereMock.mockReturnValue({
      where: vi.fn().mockReturnValue({
        get: vi.fn().mockResolvedValue({
          docs: docs.map((doc) => ({ id: doc.id, data: () => doc })),
        }),
      }),
      get: vi.fn().mockResolvedValue({
        docs: docs.map((doc) => ({ id: doc.id, data: () => doc })),
      }),
    });

    const byProvince = await getDistrictsForProvince("province-gandaki");
    expect(byProvince.map((d) => d.nameEnglish)).toEqual(["Kaski", "Nawalparasi East", "Tanahu"]);

    const allDistricts = await getAllDistricts();
    expect(allDistricts.map((d) => d.nameEnglish)).toEqual(["Kaski", "Nawalparasi East", "Tanahu"]);
  });

  it("backfills missing English names along getLocationAncestry", async () => {
    const map: Record<string, GeographicLocation> = {
      "ward-20807-01": makeLoc({
        id: "ward-20807-01",
        level: "WARD",
        name: "Ward 1",
        nameEnglish: "Ward 1",
        parentLocationId: "lg-20807",
        wardNumber: 1,
        postalCode: "2080701",
      }),
      "lg-20807": makeLoc({
        id: "lg-20807",
        level: "LOCAL_GOVERNMENT",
        name: "बिरगन्ज महानगरपालिका",
        nameEnglish: null,
        parentLocationId: "district-madhesh-parsa",
      }),
      "district-madhesh-parsa": makeLoc({
        id: "district-madhesh-parsa",
        level: "DISTRICT",
        name: "पर्सा",
        nameEnglish: null,
        parentLocationId: "province-madhesh",
      }),
      "province-madhesh": makeLoc({
        id: "province-madhesh",
        level: "PROVINCE",
        name: "मधेश प्रदेश",
        nameEnglish: null,
      }),
    };

    locationsDocMock.mockImplementation((id: string) => ({
      get: vi.fn().mockResolvedValue({
        exists: Boolean(map[id]),
        data: () => map[id],
      }),
    }));

    const chain = await getLocationAncestry("ward-20807-01");
    expect(chain.map((n) => n.nameEnglish)).toEqual([
      "Ward 1",
      "Birgunj",
      "Parsa",
      "Madhesh Pradesh",
    ]);
  });
});
