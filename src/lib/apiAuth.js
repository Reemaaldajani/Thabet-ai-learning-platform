import { verifyFirebaseIdToken } from "@/lib/firebaseAdmin";

export function getBearerToken(req) {
  const authorization = req.headers.authorization || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

/**
 * Wrap a Pages Router API handler with Firebase ID-token authentication.
 * The handler receives `req.auth` with verified claims; use `req.auth.uid` as
 * the owner ID and never accept a UID from request data as an authority.
 * Optional `roles` checks require a trusted custom claim named `role`.
 */
export function withAuth(handler, { roles = [] } = {}) {
  return async function authenticatedHandler(req, res) {
    if (req.method === "OPTIONS") return res.status(204).end();

    const token = getBearerToken(req);
    if (!token) {
      return res.status(401).json({ error: "Authentication required." });
    }

    try {
      const decodedToken = await verifyFirebaseIdToken(token);
      req.auth = decodedToken;

      if (roles.length && !roles.includes(decodedToken.role)) {
        return res.status(403).json({ error: "You do not have permission to access this resource." });
      }

      return await handler(req, res);
    } catch (error) {
      if (res.headersSent) return;
      if (error.status === 401) {
        return res.status(401).json({ error: "Invalid or expired authentication token." });
      }
      console.error("Authenticated API request failed:", error);
      return res.status(500).json({ error: "Internal server error." });
    }
  };
}
