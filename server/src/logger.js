const stamp = () => new Date().toISOString();

export const log = {
  info: (msg, extra) => console.log(JSON.stringify({ t: stamp(), level: "info", msg, ...extra })),
  warn: (msg, extra) => console.warn(JSON.stringify({ t: stamp(), level: "warn", msg, ...extra })),
  error: (msg, extra) => console.error(JSON.stringify({ t: stamp(), level: "error", msg, ...extra })),
};
