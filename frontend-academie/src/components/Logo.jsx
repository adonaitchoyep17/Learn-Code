export default function Logo({ className = "" }) {
  return (
    <img
      className={className}
      src="/logo.svg"
      width="42"
      height="42"
      alt=""
      decoding="async"
    />
  );
}
