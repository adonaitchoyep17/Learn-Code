import { useEffect, useRef, useState } from "react";

/** Couvertures logo sur fond noir plat : le noir est « découpé » via blend-mode. */
const LOGO_COVERS = new Set([
  "/covers/html-css.webp",
  "/covers/python.webp",
  "/covers/sql.webp",
  "/covers/java.webp",
  "/covers/cpp.webp",
  "/covers/arduino.webp",
  "/covers/securite-informatique.webp",
]);

function resolveSrc(src) {
  if (!src) return "";
  try {
    return new URL(src, "https://learn-code.local").pathname;
  } catch {
    return src;
  }
}

export function isLogoCover(src) {
  return LOGO_COVERS.has(resolveSrc(src));
}

/**
 * Illustration de cours. Pour les logos sans décor, ajoute un fond animé
 * réactif au pointeur (désactivé si prefers-reduced-motion).
 */
export default function CoverMedia({
  src,
  alt,
  eager = false,
  className = "",
  width = 960,
  height = 540,
}) {
  const stageRef = useRef(null);
  const [spot, setSpot] = useState({ x: 50, y: 42 });
  const logo = isLogoCover(src);

  useEffect(() => {
    if (!logo) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return undefined;

    const stage = stageRef.current;
    if (!stage) return undefined;

    let frame = 0;
    function onMove(event) {
      const rect = stage.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setSpot({
          x: Math.min(100, Math.max(0, x)),
          y: Math.min(100, Math.max(0, y)),
        });
      });
    }

    function onLeave() {
      setSpot({ x: 50, y: 42 });
    }

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [logo]);

  if (!logo) {
    return (
      <img
        className={className}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    );
  }

  return (
    <div
      ref={stageRef}
      className={`cover-stage${className ? ` ${className}` : ""}`}
      style={{
        "--cover-x": `${spot.x}%`,
        "--cover-y": `${spot.y}%`,
      }}
    >
      <span className="cover-stage-glow" aria-hidden="true" />
      <span className="cover-stage-orb cover-stage-orb-a" aria-hidden="true" />
      <span className="cover-stage-orb cover-stage-orb-b" aria-hidden="true" />
      <span className="cover-stage-grid" aria-hidden="true" />
      <img
        className="cover-stage-logo"
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}
