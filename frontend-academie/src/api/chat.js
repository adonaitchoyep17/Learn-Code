import { apiRequest } from "./client.js";

export function getChatRoom() {
  return apiRequest("/chat/room", { auth: true });
}

export function getRoomMessages(since = 0) {
  return apiRequest(`/chat/room/messages?since=${since}`, { auth: true });
}

export function sendRoomMessage(body) {
  return apiRequest("/chat/room/messages", { method: "POST", auth: true, body: { body } });
}

export function getChatPeers() {
  return apiRequest("/chat/peers", { auth: true });
}

export function getDirectMessages(userId, since = 0) {
  return apiRequest(`/chat/dm/${userId}/messages?since=${since}`, { auth: true });
}

export function sendDirectMessage(userId, body) {
  return apiRequest(`/chat/dm/${userId}/messages`, { method: "POST", auth: true, body: { body } });
}

export function blockPeer(userId) {
  return apiRequest("/chat/blocks", { method: "POST", auth: true, body: { userId } });
}

export function unblockPeer(userId) {
  return apiRequest(`/chat/blocks/${userId}`, { method: "DELETE", auth: true });
}

export function reportMessage(messageId, reason) {
  return apiRequest(`/chat/messages/${messageId}/report`, {
    method: "POST",
    auth: true,
    body: { reason },
  });
}

export function getAdminReports() {
  return apiRequest("/admin/chat/reports", { auth: true });
}

export function hideAdminMessage(messageId) {
  return apiRequest(`/admin/chat/messages/${messageId}/hide`, { method: "POST", auth: true });
}

export function deleteAdminMessage(messageId) {
  return apiRequest(`/admin/chat/messages/${messageId}`, { method: "DELETE", auth: true });
}

export function suspendAdminUser(userId) {
  return apiRequest(`/admin/chat/users/${userId}/suspend`, { method: "POST", auth: true });
}

export function getAdminChatLog() {
  return apiRequest("/admin/chat/log", { auth: true });
}
