export default function PageBanner({ image, tone, children, aside }) {
  return (
    <div
      className={`page-banner ${tone || ""} ${image ? "has-fond" : ""}`}
      style={image ? { "--fond": `url("${image}")` } : undefined}
    >
      <div className="page-banner-copy">{children}</div>
      {aside ? <div className="page-banner-aside">{aside}</div> : null}
    </div>
  );
}
