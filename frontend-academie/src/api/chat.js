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
