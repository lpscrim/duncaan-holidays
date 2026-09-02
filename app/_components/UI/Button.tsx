export default function Button({
  children,
  onClick,
  type = "button",
  className = "",
  style,
  disabled = false,
  aria,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  aria?: string;
}) {
  return (
    <button
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-sm shadow transition-all duration-150 hover:brightness-110 hover:shadow-lg hover:-translate-y-px active:translate-y-0.5 active:shadow-md active:scale-98 overflow-hidden cursor-pointer ${className}`}
      onClick={onClick}
      type={type}
      style={style}
      disabled={disabled}
      aria-label={aria}
    >
      {children}
    </button>
  );
}