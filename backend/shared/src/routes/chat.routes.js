import { Router } from "express";
import {
  deleteAdminMessage,
  deleteBlock,
  getAdminLog,
  getAdminReports,
  getAdminSuspended,
  getBlocks,
  getChatRoom,
  getDirectMessages,
  getPeers,
  getRoomMessages,
  hideAdminMessage,
  postBlock,
  postDirectMessage,
  postReport,
  postRoomMessage,
  suspendAdminUser,
  unsuspendAdminUser,
} from "../controllers/chat.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/chat/room", requireAuth, asyncHandler(getChatRoom));
router.get("/chat/room/messages", requireAuth, asyncHandler(getRoomMessages));
router.post("/chat/room/messages", requireAuth, asyncHandler(postRoomMessage));
router.get("/chat/peers", requireAuth, asyncHandler(getPeers));
router.get("/chat/dm/:userId/messages", requireAuth, asyncHandler(getDirectMessages));
router.post("/chat/dm/:userId/messages", requireAuth, asyncHandler(postDirectMessage));
router.get("/chat/blocks", requireAuth, asyncHandler(getBlocks));
router.post("/chat/blocks", requireAuth, asyncHandler(postBlock));
router.delete("/chat/blocks/:userId", requireAuth, asyncHandler(deleteBlock));
router.post("/chat/messages/:id/report", requireAuth, asyncHandler(postReport));

router.get("/admin/chat/reports", requireAuth, requireRole("admin"), asyncHandler(getAdminReports));
router.post("/admin/chat/messages/:id/hide", requireAuth, requireRole("admin"), asyncHandler(hideAdminMessage));
router.delete("/admin/chat/messages/:id", requireAuth, requireRole("admin"), asyncHandler(deleteAdminMessage));
router.post("/admin/chat/users/:id/suspend", requireAuth, requireRole("admin"), asyncHandler(suspendAdminUser));
router.post("/admin/chat/users/:id/unsuspend", requireAuth, requireRole("admin"), asyncHandler(unsuspendAdminUser));
router.get("/admin/chat/log", requireAuth, requireRole("admin"), asyncHandler(getAdminLog));
router.get("/admin/chat/suspended", requireAuth, requireRole("admin"), asyncHandler(getAdminSuspended));

export default router;
