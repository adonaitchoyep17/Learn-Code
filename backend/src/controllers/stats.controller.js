import { getCatalogStats } from "../models/course.model.js";

export async function getStats(_req, res) {
  const stats = await getCatalogStats();
  res.json(stats);
}
