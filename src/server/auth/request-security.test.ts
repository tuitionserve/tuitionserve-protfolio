import { describe, expect, it } from "vitest";
import { isSameOriginRequest } from "@/server/auth/request-security";

function makeRequest(
  url: string,
  headersMap: Record<string, string>,
): { url: string; headers: Headers } {
  return {
    url,
    headers: new Headers(headersMap),
  };
}

describe("isSameOriginRequest", () => {
  it("allows same-origin browser fetch requests", () => {
    const req = makeRequest("https://tuitionserve.example/api/auth/session", {
      origin: "https://tuitionserve.example",
      "sec-fetch-site": "same-origin",
      host: "tuitionserve.example",
    });
    expect(isSameOriginRequest(req)).toBe(true);
  });

  it("allows reverse-proxied same-origin requests matching x-forwarded-host", () => {
    const req = makeRequest("http://127.0.0.1:3000/api/auth/session", {
      origin: "https://tuitionserve.com",
      "sec-fetch-site": "same-origin",
      "x-forwarded-host": "tuitionserve.com",
      "x-forwarded-proto": "https",
    });
    expect(isSameOriginRequest(req)).toBe(true);
  });

  it("rejects cross-site and same-site Sec-Fetch-Site requests", () => {
    expect(
      isSameOriginRequest(
        makeRequest("https://tuitionserve.example/api/auth/session", {
          origin: "https://evil.example",
          "sec-fetch-site": "cross-site",
        }),
      ),
    ).toBe(false);

    expect(
      isSameOriginRequest(
        makeRequest("https://tuitionserve.example/api/auth/logout", {
          origin: "https://sub.tuitionserve.example",
          "sec-fetch-site": "same-site",
        }),
      ),
    ).toBe(false);
  });

  it("rejects mismatched Origin, null Origin, or cross-origin Referer", () => {
    expect(
      isSameOriginRequest(
        makeRequest("https://tuitionserve.example/api/auth/session", {
          origin: "https://evil.example",
          host: "tuitionserve.example",
        }),
      ),
    ).toBe(false);

    expect(
      isSameOriginRequest(
        makeRequest("https://tuitionserve.example/api/auth/session", {
          origin: "null",
          host: "tuitionserve.example",
        }),
      ),
    ).toBe(false);

    expect(
      isSameOriginRequest(
        makeRequest("https://tuitionserve.example/api/auth/logout", {
          referer: "https://evil.example/form",
          host: "tuitionserve.example",
        }),
      ),
    ).toBe(false);
  });

  it("allows non-browser requests without Origin, Referer, or Sec-Fetch-Site", () => {
    expect(
      isSameOriginRequest(makeRequest("https://tuitionserve.example/api/auth/logout", {})),
    ).toBe(true);
  });
});
