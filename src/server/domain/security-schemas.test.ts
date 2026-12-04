import { describe, expect, it } from "vitest";
import { blogPostSchema } from "@/server/domain/blog-schema";
import {
  branchCoverageArraySchema,
  setBranchStatusSchema,
  updateBranchCoverageSchema,
} from "@/server/domain/branch-schema";
import { extractClientIp } from "@/server/domain/rate-limit";

describe("blogPostSchema coverImageUrl hardening", () => {
  const coverUrlSchema = blogPostSchema.shape.coverImageUrl;

  it("rejects protocol-relative // URLs and non-HTTPS schemes", () => {
    expect(coverUrlSchema.safeParse("//evil.example/payload.png").success).toBe(false);
    expect(coverUrlSchema.safeParse("///evil.example/payload.png").success).toBe(false);
    expect(coverUrlSchema.safeParse("http://insecure.example/cover.png").success).toBe(false);
    expect(coverUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
  });

  it("allows https://, single-leading-slash relative paths, and null", () => {
    expect(coverUrlSchema.safeParse("https://cdn.example.com/cover.webp").success).toBe(true);
    expect(coverUrlSchema.safeParse("/api/media/blog-cover/post-1.png").success).toBe(true);
    expect(coverUrlSchema.safeParse(null).success).toBe(true);
  });
});

describe("branch coverage & status schemas", () => {
  it("validates well-formed coverage arrays and rejects malformed ones", () => {
    expect(
      branchCoverageArraySchema.safeParse([
        { districtId: "kathmandu", districtName: "Kathmandu", localGovernmentIds: ["kmc"] },
      ]).success,
    ).toBe(true);

    expect(branchCoverageArraySchema.safeParse([{ districtId: "" }]).success).toBe(false);
    expect(branchCoverageArraySchema.safeParse("invalid").success).toBe(false);
  });

  it("rejects arbitrary branch status strings", () => {
    expect(setBranchStatusSchema.safeParse({ branchId: "b1", status: "ACTIVE" }).success).toBe(true);
    expect(setBranchStatusSchema.safeParse({ branchId: "b1", status: "INACTIVE" }).success).toBe(true);
    expect(setBranchStatusSchema.safeParse({ branchId: "b1", status: "DELETED" }).success).toBe(false);
    expect(setBranchStatusSchema.safeParse({ branchId: "   ", status: "ACTIVE" }).success).toBe(false);
  });

  it("validates updateBranchCoverage payload", () => {
    expect(
      updateBranchCoverageSchema.safeParse({
        branchId: "branch-1",
        name: "Kathmandu Hub",
        city: "Kathmandu",
        coverage: [{ districtId: "kathmandu" }],
      }).success,
    ).toBe(true);
  });
});

describe("extractClientIp anti-spoofing priority", () => {
  it("ignores spoofed leftmost x-forwarded-for when proxy headers exist", () => {
    const hdrs = new Headers({
      "x-forwarded-for": "1.1.1.1, 2.2.2.2, 198.51.100.77",
      "cf-connecting-ip": "203.0.113.10",
      "x-vercel-forwarded-for": "203.0.113.20",
      "x-real-ip": "203.0.113.30",
    });
    expect(extractClientIp(hdrs)).toBe("203.0.113.10");
  });

  it("prefers x-vercel-forwarded-for over x-real-ip and x-forwarded-for", () => {
    const hdrs = new Headers({
      "x-forwarded-for": "1.1.1.1, 198.51.100.77",
      "x-vercel-forwarded-for": "203.0.113.20",
      "x-real-ip": "203.0.113.30",
    });
    expect(extractClientIp(hdrs)).toBe("203.0.113.20");
  });

  it("uses rightmost x-forwarded-for hop instead of spoofable leftmost hop", () => {
    const hdrs = new Headers({
      "x-forwarded-for": "127.0.0.1, 8.8.8.8, 198.51.100.42",
    });
    expect(extractClientIp(hdrs)).toBe("198.51.100.42");
  });

  it("falls back to unknown when no IP headers exist", () => {
    expect(extractClientIp(new Headers())).toBe("unknown");
  });
});
