import { useTheme } from "../../context/AppContext";

export default function Badge({
  children,
  icon: Icon,
  variant = "default",
  active = false,
  onClick,
  className = "",
  "aria-label": ariaLabel,
}) {
  const { primaryColor } = useTheme();

  const baseStyles =
    "inline-flex items-center gap-1.5 sm:gap-2 px-2 py-1 sm:px-3 sm:py-1.5 rounded-full text-xs sm:text-sm font-medium transition";

  const defaultVariant = active
    ? {
        border: `2px solid ${primaryColor}`,
        backgroundColor: "white",
        color: primaryColor,
      }
    : {};

  const variants = {
    default: active
      ? ""
      : "border border-gray-300 bg-white text-gray-800 hover:bg-gray-50",
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
  };

  return (
    <button
      type="button"
      className={`${baseStyles} ${variants[variant]} ${className}`}
      style={active && variant === "default" ? defaultVariant : {}}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {Icon && (
        <Icon
          className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
            active ? "" : "text-gray-500"
          }`}
          style={active ? { color: primaryColor } : {}}
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
