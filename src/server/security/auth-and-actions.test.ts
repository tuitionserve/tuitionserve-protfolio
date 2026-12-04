import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  verifyIdTokenMock,
  createSessionCookieMock,
  verifySessionCookieMock,
  revokeRefreshTokensMock,
  updateUserMock,
  requireRoleMock,
  requireSessionMock,
  writeAuditEventMock,
  parentWhereMock,
  parentDocMock,
  userAccountUpdateMock,
  userAccountGetMock,
  generateSequentialUidMock,
  cookiesGetMock,
} = vi.hoisted(() => ({
  verifyIdTokenMock: vi.fn(),
  createSessionCookieMock: vi.fn(),
  verifySessionCookieMock: vi.fn(),
  revokeRefreshTokensMock: vi.fn(),
  updateUserMock: vi.fn(),
  requireRoleMock: vi.fn(),
  requireSessionMock: vi.fn(),
  writeAuditEventMock: vi.fn(),
  parentWhereMock: vi.fn(),
  parentDocMock: vi.fn(),
  userAccountUpdateMock: vi.fn(),
  userAccountGetMock: vi.fn(),
  generateSequentialUidMock: vi.fn(),
  cookiesGetMock: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookiesGetMock })),
  headers: vi.fn(async () => new Headers()),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/firebase/admin", () => ({
  adminAuth: {
    verifyIdToken: verifyIdTokenMock,
    createSessionCookie: createSessionCookieMock,
    verifySessionCookie: verifySessionCookieMock,
    revokeRefreshTokens: revokeRefreshTokensMock,
    updateUser: updateUserMock,
    getUserByEmail: vi.fn(),
    createUser: vi.fn(),
  },
  adminFirestore: {
    runTransaction: vi.fn(),
  },
}));

vi.mock("@/server/auth/guards", () => ({
  requireRole: requireRoleMock,
  requireSession: requireSessionMock,
  assertBranchScope: vi.fn(),
}));

vi.mock("@/server/domain/audit", () => ({
  writeAuditEvent: writeAuditEventMock,
}));

vi.mock("@/server/domain/ids", () => ({
  generateSequentialUid: generateSequentialUidMock,
}));

vi.mock("@/server/auth/provisioning", () => ({
  ensureTutorAccount: vi.fn(),
}));

vi.mock("@/server/actions/messaging", () => ({
  loadConversationForParticipant: vi.fn(),
}));

vi.mock("@/server/domain/collections", () => ({
  userAccountsCollection: () => ({
    doc: () => ({
      get: userAccountGetMock,
      update: userAccountUpdateMock,
    }),
  }),
  tutorsCollection: () => ({
    doc: () => ({
      get: vi.fn(async () => ({ exists: false, data: () => undefined })),
    }),
  }),
  parentsCollection: () => ({
    where: parentWhereMock,
    doc: parentDocMock,
  }),
  branchesCollection: () => ({ doc: vi.fn() }),
  blogPostsCollection: () => ({ doc: vi.fn() }),
  tutorProfileChangeRequestsCollection: () => ({ doc: vi.fn() }),
  tutorProfilesCollection: () => ({ doc: vi.fn() }),
  messagesCollection: () => ({ where: vi.fn() }),
  studentsCollection: () => ({ doc: vi.fn() }),
  tuitionRequestsCollection: () => ({ doc: vi.fn() }),
  geographicLocationsCollection: () => ({ doc: vi.fn() }),
}));

import { POST as sessionPost } from "@/app/api/auth/session/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import { GET as streamGet } from "@/app/api/messages/[conversationId]/stream/route";
import { completeForcedPasswordChange, setAdminAccountStatus } from "@/server/actions/admin-users";
import { toggleBlogPostStatus } from "@/server/actions/blogs";
import { setBranchStatus } from "@/server/actions/branch";
import { reviewProfileChangeRequest } from "@/server/actions/profile-changes";
import { findOrCreateContact } from "@/server/actions/parent-request";

describe("auth endpoints security hardening", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("blocks cross-origin POST to /api/auth/session", async () => {
    const req = new NextRequest("https://tuitionserve.example/api/auth/session", {
      method: "POST",
      headers: {
        origin: "https://evil.example",
        "sec-fetch-site": "cross-site",
        "content-type": "application/json",
        "cf-connecting-ip": "203.0.113.1",
      },
      body: JSON.stringify({ idToken: "tok" }),
    });
    const res = await sessionPost(req);
    expect(res.status).toBe(403);
    expect(verifyIdTokenMock).not.toHaveBeenCalled();
  });

  it("rejects text/plain Login CSRF POST on /api/auth/session with 415", async () => {
    const req = new NextRequest("https://tuitionserve.example/api/auth/session", {
      method: "POST",
      headers: {
        origin: "https://tuitionserve.example",
        "sec-fetch-site": "same-origin",
        "content-type": "text/plain",
        "cf-connecting-ip": "203.0.113.2",
      },
      body: '{"idToken":"tok"}',
    });
    const res = await sessionPost(req);
    expect(res.status).toBe(415);
  });

  it("rejects stale auth_time (>300s) before minting session cookie", async () => {
    verifyIdTokenMock.mockResolvedValueOnce({
      uid: "u1",
      email: "a@example.com",
      auth_time: Math.floor(Date.now() / 1000) - 600,
    });

    const req = new NextRequest("https://tuitionserve.example/api/auth/session", {
      method: "POST",
      headers: {
        origin: "https://tuitionserve.example",
        "sec-fetch-site": "same-origin",
        "content-type": "application/json",
        "cf-connecting-ip": "203.0.113.3",
      },
      body: JSON.stringify({ idToken: "stale-token" }),
    });
    const res = await sessionPost(req);
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "STALE_AUTH_TOKEN" });
    expect(createSessionCookieMock).not.toHaveBeenCalled();
  });

  it("verifies ID token once and mints cookie for fresh auth_time, and enforces rate limit", async () => {
    const nowSec = Math.floor(Date.now() / 1000);
    verifyIdTokenMock.mockResolvedValue({
      uid: "admin-1",
      email: "admin@example.com",
      auth_time: nowSec - 5,
    });
    userAccountGetMock.mockResolvedValue({
      exists: true,
      data: () => ({ role: "SUPER_ADMIN", branchId: null, accountStatus: "ACTIVE", email: "admin@example.com" }),
    });
    createSessionCookieMock.mockResolvedValue("cookie-val");

    const req = new NextRequest("https://tuitionserve.example/api/auth/session", {
      method: "POST",
      headers: {
        origin: "https://tuitionserve.example",
        "sec-fetch-site": "same-origin",
        "content-type": "application/json",
        "cf-connecting-ip": "203.0.113.4",
      },
      body: JSON.stringify({ idToken: "fresh-token" }),
    });
    const res = await sessionPost(req);
    expect(res.status).toBe(200);
    expect(verifyIdTokenMock).toHaveBeenCalledTimes(1);
    expect(createSessionCookieMock).toHaveBeenCalledTimes(1);

    // Rate limit enforcement: >20 attempts from same IP triggers 429
    let limitedStatus = 0;
    for (let i = 0; i < 21; i++) {
      const burstReq = new NextRequest("https://tuitionserve.example/api/auth/session", {
        method: "POST",
        headers: {
          origin: "https://tuitionserve.example",
          "sec-fetch-site": "same-origin",
          "content-type": "application/json",
          "cf-connecting-ip": "203.0.113.99",
        },
        body: JSON.stringify({ idToken: "fresh-token" }),
      });
      const r = await sessionPost(burstReq);
      limitedStatus = r.status;
    }
    expect(limitedStatus).toBe(429);
  });

  it("blocks cross-origin POST to /api/auth/logout and allows same-origin", async () => {
    const crossReq = new NextRequest("https://tuitionserve.example/api/auth/logout", {
      method: "POST",
      headers: {
        origin: "https://evil.example",
        "sec-fetch-site": "cross-site",
      },
    });
    expect((await logoutPost(crossReq)).status).toBe(403);

    const sameReq = new NextRequest("https://tuitionserve.example/api/auth/logout", {
      method: "POST",
      headers: {
        origin: "https://tuitionserve.example",
        "sec-fetch-site": "same-origin",
      },
    });
    expect((await logoutPost(sameReq)).status).toBe(200);
  });
});

describe("SSE stream since timestamp guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 INVALID_SINCE on out-of-bounds or negative since query params", async () => {
    cookiesGetMock.mockReturnValue({ value: "valid-session-cookie" });
    verifySessionCookieMock.mockResolvedValue({ uid: "admin-1" });
    userAccountGetMock.mockResolvedValue({
      exists: true,
      data: () => ({
        id: "admin-1",
        email: "admin@example.com",
        fullName: "Admin",
        role: "SUPER_ADMIN",
        branchId: null,
        accountStatus: "ACTIVE",
        mustChangePassword: false,
      }),
    });

    for (const badSince of ["1e25", "-10", "9999999999999999", "not-a-number"]) {
      const res = await streamGet(
        new NextRequest(`https://tuitionserve.example/api/messages/conv-1/stream?since=${badSince}`),
        { params: Promise.resolve({ conversationId: "conv-1" }) },
      );
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "INVALID_SINCE" });
    }
  });
});

describe("admin forced password change, account disablement, schemas, and contact isolation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("enforces password policy, UID match, and fresh auth_time on completeForcedPasswordChange", async () => {
    requireSessionMock.mockResolvedValue({ uid: "admin-1", role: "BRANCH_ADMIN" });

    // Too short (<8 chars)
    const shortRes = await completeForcedPasswordChange({ idToken: "tok", newPassword: "short" });
    expect(shortRes.ok).toBe(false);
    expect(updateUserMock).not.toHaveBeenCalled();

    // UID mismatch
    verifyIdTokenMock.mockResolvedValueOnce({ uid: "other-uid", auth_time: Math.floor(Date.now() / 1000) });
    const mismatchRes = await completeForcedPasswordChange({ idToken: "tok", newPassword: "ValidPassword123" });
    expect(mismatchRes.ok).toBe(false);
    expect(updateUserMock).not.toHaveBeenCalled();

    // Stale auth_time
    verifyIdTokenMock.mockResolvedValueOnce({ uid: "admin-1", auth_time: Math.floor(Date.now() / 1000) - 400 });
    const staleRes = await completeForcedPasswordChange({ idToken: "tok", newPassword: "ValidPassword123" });
    expect(staleRes.ok).toBe(false);
    expect(updateUserMock).not.toHaveBeenCalled();

    // Valid fresh re-auth updates Firebase Auth password, revokes tokens, and clears flag
    verifyIdTokenMock.mockResolvedValueOnce({ uid: "admin-1", auth_time: Math.floor(Date.now() / 1000) - 10 });
    const okRes = await completeForcedPasswordChange({ idToken: "tok", newPassword: "ValidPassword123" });
    expect(okRes).toEqual({ ok: true });
    expect(updateUserMock).toHaveBeenCalledWith("admin-1", { password: "ValidPassword123" });
    expect(revokeRefreshTokensMock).toHaveBeenCalledWith("admin-1");
    expect(userAccountUpdateMock).toHaveBeenCalledWith(expect.objectContaining({ mustChangePassword: false }));
  });

  it("disables Firebase Auth and revokes refresh tokens in setAdminAccountStatus", async () => {
    requireRoleMock.mockResolvedValue({ uid: "super-1", role: "SUPER_ADMIN" });

    const badStatus = await setAdminAccountStatus("admin-2", "HACKED" as never);
    expect(badStatus.ok).toBe(false);

    userAccountGetMock.mockResolvedValueOnce({ exists: true, data: () => ({ role: "BRANCH_ADMIN" }) });
    const disabledRes = await setAdminAccountStatus("admin-2", "DISABLED");
    expect(disabledRes).toEqual({ ok: true });
    expect(updateUserMock).toHaveBeenCalledWith("admin-2", { disabled: true });
    expect(revokeRefreshTokensMock).toHaveBeenCalledWith("admin-2");
  });

  it("rejects invalid runtime inputs in toggleBlogPostStatus, setBranchStatus, and reviewProfileChangeRequest", async () => {
    requireRoleMock.mockResolvedValue({ uid: "super-1", role: "SUPER_ADMIN" });

    expect((await toggleBlogPostStatus("p1", "ARCHIVED" as never)).ok).toBe(false);
    expect((await setBranchStatus("b1", "DELETED" as never)).ok).toBe(false);
    expect((await reviewProfileChangeRequest("r1", "INVALID" as never)).ok).toBe(false);
    expect((await reviewProfileChangeRequest("r1", "REJECT", "x".repeat(501))).ok).toBe(false);
  });

  it("does not overwrite existing Parent records when allowReuseByPhone is omitted/false", async () => {
    const setMock = vi.fn();
    parentDocMock.mockReturnValue({ id: "new-parent-id", set: setMock });
    generateSequentialUidMock.mockResolvedValue("PRN-0001");

    const createdId = await findOrCreateContact("Attacker Name", "9800000001", "attacker@example.com", {} as never);
    expect(createdId).toBe("new-parent-id");
    expect(parentWhereMock).not.toHaveBeenCalled();
    expect(setMock).toHaveBeenCalledWith(
      expect.objectContaining({ fullName: "Attacker Name", phone: "9800000001" }),
    );
  });

  it("reuses and updates existing Parent records only when allowReuseByPhone is explicitly true", async () => {
    const updateMock = vi.fn();
    parentWhereMock.mockReturnValue({
      limit: () => ({
        get: async () => ({ empty: false, docs: [{ id: "existing-parent" }] }),
      }),
    });
    parentDocMock.mockReturnValue({ update: updateMock });

    const existingId = await findOrCreateContact("Verified Name", "9800000001", "ok@example.com", {} as never, {
      allowReuseByPhone: true,
    });
    expect(existingId).toBe("existing-parent");
    expect(parentWhereMock).toHaveBeenCalledWith("phone", "==", "9800000001");
    expect(updateMock).toHaveBeenCalledWith(
      expect.objectContaining({ fullName: "Verified Name", email: "ok@example.com" }),
    );
  });
});
