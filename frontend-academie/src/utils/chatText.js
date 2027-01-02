export function visibleChatBody(message) {
  if (!message) return "";
  if (message.hidden) return "Message masqué par la modération.";
  return String(message.body || "");
}
