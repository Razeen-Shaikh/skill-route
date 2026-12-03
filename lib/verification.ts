export function verificationUrl(token: string, base: string) {
    const root = base.replace(/\/$/, "");
    return `${root}/auth/verify-email?token=${encodeURIComponent(token)}`;
}
