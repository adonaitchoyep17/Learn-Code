export default function Logo({ className = "brand-mark" }) {
  return (
    <picture>
      <source
        type="image/webp"
        srcSet="/logo-learn-code-128.webp 128w, /logo-learn-code.webp 256w"
        sizes="(max-width: 48rem) 3.5rem, 4.15rem"
      />
      <img
        className={className}
        src="/logo-learn-code.png"
        width="256"
        height="256"
        alt=""
        decoding="async"
      />
    </picture>
  );
}
