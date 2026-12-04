import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  findOverlappingBranchCoverage,
  resolveBranchIdForLocation,
  validateWardLocationScope,
} from "./branch-routing";
import type { GeographicLocation, Branch } from "./types";

vi.mock("./collections", () => ({
  branchesCollection: vi.fn(),
  geographicLocationsCollection: vi.fn(),
}));

vi.mock("@/server/queries/location-hierarchy", () => ({
  getLocationAncestry: vi.fn(),
}));

import { branchesCollection, geographicLocationsCollection } from "./collections";
import { getLocationAncestry } from "@/server/queries/location-hierarchy";

const mockedBranchesCollection = vi.mocked(branchesCollection);
const mockedLocationsCollection = vi.mocked(geographicLocationsCollection);
const mockedGetLocationAncestry = vi.mocked(getLocationAncestry);

function mockLocation(loc: Partial<GeographicLocation>) {
  mockedLocationsCollection.mockReturnValue({
    doc: vi.fn().mockReturnValue({
      get: vi.fn().mockResolvedValue({
        exists: true,
        data: () => loc as GeographicLocation,
      }),
    }),
  } as unknown as ReturnType<typeof geographicLocationsCollection>);
}

function mockBranches(branches: Partial<Branch>[]) {
  mockedBranchesCollection.mockReturnValue({
    where: vi.fn().mockReturnValue({
      get: vi.fn().mockResolvedValue({
        docs: branches.map((b) => ({
          id: b.id ?? "branch-1",
          data: () => b as Branch,
        })),
      }),
    }),
  } as unknown as ReturnType<typeof branchesCollection>);
}

describe("resolveBranchIdForLocation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("routes location when entire district is covered by a branch", async () => {
    mockLocation({ id: "ward-dhanushadham-1", level: "WARD" });

    mockedGetLocationAncestry.mockResolvedValue([
      { id: "ward-dhanushadham-1", level: "WARD" } as GeographicLocation,
      { id: "lg-dhanushadham", level: "LOCAL_GOVERNMENT", name: "धनुषाधाम नगरपालिका", nameEnglish: "Dhanushadham Municipality" } as GeographicLocation,
      { id: "district-dhanusha", level: "DISTRICT", name: "धनुषा", nameEnglish: "Dhanusha" } as GeographicLocation,
      { id: "province-madhesh", level: "PROVINCE", name: "मधेश", nameEnglish: "Madhesh" } as GeographicLocation,
    ]);

    mockBranches([
      {
        id: "branch-janakpur",
        name: "Janakpur Branch",
        city: "Janakpur",
        status: "ACTIVE",
        coverage: [
          {
            districtId: "district-dhanusha",
            localGovernmentIds: [], // entire district
          },
        ],
      },
    ]);

    const branchId = await resolveBranchIdForLocation("ward-dhanushadham-1");
    expect(branchId).toBe("branch-janakpur");
  });

  it("routes location when specific municipality matches", async () => {
    mockLocation({ id: "ward-janakpur-1", level: "WARD" });

    mockedGetLocationAncestry.mockResolvedValue([
      { id: "ward-janakpur-1", level: "WARD" } as GeographicLocation,
      { id: "lg-janakpurdham", level: "LOCAL_GOVERNMENT", name: "जनकपुरधाम उपमहानगरपालिका", nameEnglish: "Janakpurdham" } as GeographicLocation,
      { id: "district-dhanusha", level: "DISTRICT", name: "धनुषा", nameEnglish: "Dhanusha" } as GeographicLocation,
    ]);

    mockBranches([
      {
        id: "branch-janakpur",
        name: "Janakpur Branch",
        city: "Janakpur",
        status: "ACTIVE",
        coverage: [
          {
            districtId: "district-dhanusha",
            localGovernmentIds: ["lg-janakpurdham"],
          },
        ],
      },
    ]);

    const branchId = await resolveBranchIdForLocation("ward-janakpur-1");
    expect(branchId).toBe("branch-janakpur");
  });

  it("does not match branch if district is restricted and this municipality is not included", async () => {
    mockLocation({ id: "ward-dhanushadham-1", level: "WARD" });

    mockedGetLocationAncestry.mockResolvedValue([
      { id: "ward-dhanushadham-1", level: "WARD" } as GeographicLocation,
      { id: "lg-dhanushadham", level: "LOCAL_GOVERNMENT", name: "धनुषाधाम नगरपालिका", nameEnglish: "Dhanushadham" } as GeographicLocation,
      { id: "district-dhanusha", level: "DISTRICT", name: "धनुषा", nameEnglish: "Dhanusha" } as GeographicLocation,
    ]);

    mockBranches([
      {
        id: "branch-janakpur",
        name: "Janakpur Branch",
        city: "Janakpur",
        status: "ACTIVE",
        coverage: [
          {
            districtId: "district-dhanusha",
            localGovernmentIds: ["lg-janakpurdham"], // Only Janakpurdham, not Dhanushadham
          },
        ],
      },
    ]);

    const branchId = await resolveBranchIdForLocation("ward-dhanushadham-1");
    expect(branchId).toBeNull();
  });

  it("falls back to legacy city name match when branch has no structured coverage", async () => {
    mockLocation({ id: "ward-pokhara-1", level: "WARD" });

    mockedGetLocationAncestry.mockResolvedValue([
      { id: "ward-pokhara-1", level: "WARD" } as GeographicLocation,
      { id: "lg-pokhara", level: "LOCAL_GOVERNMENT", name: "पोखरा महानगरपालिका", nameEnglish: "Pokhara Metropolitan City" } as GeographicLocation,
      { id: "district-kaski", level: "DISTRICT", name: "कास्की", nameEnglish: "Kaski" } as GeographicLocation,
    ]);

    mockBranches([
      {
        id: "branch-pokhara",
        name: "Pokhara Branch",
        city: "Pokhara",
        status: "ACTIVE",
        // No coverage defined -> legacy fallback
      },
    ]);

    const branchId = await resolveBranchIdForLocation("ward-pokhara-1");
    expect(branchId).toBe("branch-pokhara");
  });
});

describe("findOverlappingBranchCoverage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("detects overlap when an active branch already covers the entire district", async () => {
    mockBranches([
      {
        id: "branch-1",
        name: "Kathmandu Main",
        status: "ACTIVE",
        coverage: [{ districtId: "district-ktm", localGovernmentIds: [] }],
      },
    ]);

    const overlap = await findOverlappingBranchCoverage(
      [{ districtId: "district-ktm", districtName: "Kathmandu", localGovernmentIds: ["lg-ktm"] }],
      "branch-2",
    );
    expect(overlap).toEqual({ branchName: "Kathmandu Main", districtName: "Kathmandu" });
  });

  it("allows different municipalities in the same district across two branches", async () => {
    mockBranches([
      {
        id: "branch-1",
        name: "Kathmandu North",
        status: "ACTIVE",
        coverage: [{ districtId: "district-ktm", localGovernmentIds: ["lg-budhanilkantha"] }],
      },
    ]);

    const overlap = await findOverlappingBranchCoverage(
      [{ districtId: "district-ktm", districtName: "Kathmandu", localGovernmentIds: ["lg-ktm"] }],
      "branch-2",
    );
    expect(overlap).toBeNull();
  });
});

describe("validateWardLocationScope", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects empty, missing, or non-ward locations", async () => {
    const emptyRes = await validateWardLocationScope("   ");
    expect(emptyRes.ok).toBe(false);
    if (!emptyRes.ok) {
      expect(emptyRes.fieldErrors.locationId).toBeTruthy();
    }

    mockedLocationsCollection.mockReturnValue({
      doc: vi.fn().mockReturnValue({
        get: vi.fn().mockResolvedValue({ exists: false, data: () => undefined }),
      }),
    } as unknown as ReturnType<typeof geographicLocationsCollection>);
    const missingRes = await validateWardLocationScope("missing-id");
    expect(missingRes.ok).toBe(false);

    mockLocation({ id: "district-ktm", level: "DISTRICT" });
    const districtRes = await validateWardLocationScope("district-ktm");
    expect(districtRes.ok).toBe(false);
  });

  it("rejects BRANCH_ADMIN with unassigned branchId even on a valid ward", async () => {
    mockLocation({ id: "ward-ktm-1", level: "WARD" });
    mockedGetLocationAncestry.mockResolvedValue([
      { id: "ward-ktm-1", level: "WARD" } as GeographicLocation,
      { id: "district-ktm", level: "DISTRICT" } as GeographicLocation,
    ]);
    mockBranches([]);

    const res = await validateWardLocationScope("ward-ktm-1", {
      role: "BRANCH_ADMIN",
      branchId: null,
    });
    expect(res).toEqual({
      ok: false,
      error: "This location falls outside your branch.",
      fieldErrors: { locationId: "This location falls outside your branch." },
    });
  });

  it("enforces matching branchId for BRANCH_ADMIN and permits matching ward", async () => {
    mockLocation({ id: "ward-janakpur-1", level: "WARD" });
    mockedGetLocationAncestry.mockResolvedValue([
      { id: "ward-janakpur-1", level: "WARD" } as GeographicLocation,
      { id: "lg-janakpurdham", level: "LOCAL_GOVERNMENT" } as GeographicLocation,
      { id: "district-dhanusha", level: "DISTRICT" } as GeographicLocation,
    ]);
    mockBranches([
      {
        id: "branch-janakpur",
        status: "ACTIVE",
        coverage: [{ districtId: "district-dhanusha", localGovernmentIds: ["lg-janakpurdham"] }],
      },
    ]);

    const denied = await validateWardLocationScope("ward-janakpur-1", {
      role: "BRANCH_ADMIN",
      branchId: "branch-kathmandu",
    });
    expect(denied.ok).toBe(false);

    const allowed = await validateWardLocationScope("ward-janakpur-1", {
      role: "BRANCH_ADMIN",
      branchId: "branch-janakpur",
    });
    expect(allowed).toEqual({ ok: true, branchId: "branch-janakpur" });
  });
});
