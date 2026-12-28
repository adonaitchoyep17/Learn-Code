export async function getAdminPing(_req, res) {
  res.json({ ok: true, role: "admin" });
}
