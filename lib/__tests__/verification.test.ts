import { verificationUrl } from "@/lib/verification";

describe("email verification link", () => {
    it("points at the auth page that can redeem the token", () => {
        expect(verificationUrl("abc", "http://localhost:3000")).toBe(
            "http://localhost:3000/auth/verify-email?token=abc"
        );
    });

    it("strips a trailing slash and encodes the token", () => {
        expect(verificationUrl("a/b c", "https://skillroute.example/")).toBe(
            "https://skillroute.example/auth/verify-email?token=a%2Fb%20c"
        );
    });
});
