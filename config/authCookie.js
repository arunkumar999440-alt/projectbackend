export function getAuthCookieOptions(req) {
  const origin = req.get("origin");
  let crossSite = process.env.NODE_ENV === "production";

  if (origin) {
    try {
      const { hostname, protocol } = new URL(origin);
      crossSite = crossSite || (protocol === "https:" && hostname !== "localhost" && hostname !== "127.0.0.1");
    } catch {
      crossSite = crossSite || false;
    }
  }

  return {
    httpOnly: true,
    secure: crossSite,
    sameSite: crossSite ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}
