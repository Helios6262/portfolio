// A picture slot. With no image yet it shows a hatched box and a hint of what goes there.
export function Photo({
  src,
  hint,
  alt,
  className = "",
  children,
}: {
  src: string | null;
  hint: string;
  alt?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  if (src) {
    return (
      <div className={`photo ${className}`}>
        <img src={src} alt={alt ?? ""} loading="lazy" />
        {children}
      </div>
    );
  }
  return (
    <div className={`ph-box ${className}`}>
      {children}
      <span className="hint">{hint}</span>
    </div>
  );
}
