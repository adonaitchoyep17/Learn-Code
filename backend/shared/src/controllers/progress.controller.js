import { listUserProgress } from "../models/progress.model.js";

export async function getMyProgress(req, res) {
  const courses = await listUserProgress(req.user.id);
  res.json({ courses });
}
