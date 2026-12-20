import { describe, expect, it } from "vitest";

import { userFromToken } from "@/shared/auth/server/account-auth.adapter";

const SOAP = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims";

const tokenOf = (claims: Record<string, unknown>) =>
  `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`;

describe("userFromToken", () => {
  it("reads the claim names the account service writes", () => {
    const user = userFromToken(
      tokenOf({
        [`${SOAP}/nameidentifier`]: "acc-1",
        [`${SOAP}/name`]: "mina",
        [`${SOAP}/emailaddress`]: "mina@example.com",
        permission: ["conversation:view", "conversation:reply"],
        tenant_id: "tenant-1",
      }),
    );

    expect(user).toMatchObject({
      id: "acc-1",
      name: "mina",
      email: "mina@example.com",
      permissions: ["conversation:view", "conversation:reply"],
      tenant: { id: "tenant-1" },
    });
  });

  it("accepts the short claim names too", () => {
    const user = userFromToken(
      tokenOf({
        sub: "u1",
        name: "Leo",
        email: "leo@example.com",
        permission: "a",
      }),
    );

    expect(user).toMatchObject({ id: "u1", name: "Leo", permissions: ["a"] });
  });

  it("returns null for a token without a payload", () => {
    expect(userFromToken("nope")).toBeNull();
  });
});
