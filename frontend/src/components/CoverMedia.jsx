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
  "/covers/git.webp",
  "/covers/javascript.webp",
  "/covers/git-256.webp",
  "/covers/javascript-256.webp",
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
const LOGO_SRCSET = {
  "/covers/git.webp": "/covers/git-256.webp 256w, /covers/git.webp 512w",
  "/covers/javascript.webp":
    "/covers/javascript-256.webp 256w, /covers/javascript.webp 512w",
};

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
  const resolved = resolveSrc(src);
  const logo = isLogoCover(src);
  const srcSet = LOGO_SRCSET[resolved];
  // Carte mobile ~356px : annoncer 256px faisait choisir la variante 256w
  // (surtout à DPR 1). 90vw ≈ largeur réelle → 512w dès ~285px CSS / DPR 1.
  const sizes = srcSet ? "(max-width: 640px) 90vw, 512px" : undefined;
  const squareLogo = Boolean(srcSet);
  const intrinsicWidth = squareLogo ? 512 : width;
  const intrinsicHeight = squareLogo ? 512 : height;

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
        width={intrinsicWidth}
        height={intrinsicHeight}
        srcSet={srcSet}
        sizes={sizes}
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
        width={intrinsicWidth}
        height={intrinsicHeight}
        srcSet={srcSet}
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}
