import { withAuth } from "@/lib/apiAuth";
import { getAdminDb } from "@/lib/firebaseAdmin";

async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }

  // The UID comes only from the verified Firebase ID token.
  const uid = req.auth.uid;
  const snapshot = await getAdminDb().collection("users").doc(uid).get();
  return res.status(200).json({
    uid,
    profile: snapshot.exists ? snapshot.data() : null,
  });
}

export default withAuth(handler);
