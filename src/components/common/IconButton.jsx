export default function IconButton({
  icon: Icon,
  onClick,
  variant = "default",
  size = "md",
  className = "",
  "aria-label": ariaLabel,
  ...props
}) {
  const baseStyles =
    "rounded-full inline-flex items-center justify-center transition cursor-pointer";

  const variants = {
    default: "border border-gray-300 bg-white hover:bg-gray-50 text-gray-700",
    ghost: "hover:bg-gray-100 text-gray-600",
    primary: "bg-pink-500 hover:bg-pink-600 text-white",
  };

  const sizes = {
    sm: "w-6 h-6 sm:w-7 sm:h-7",
    md: "w-8 h-8 sm:w-9 sm:h-9",
    lg: "w-10 h-10 sm:w-11 sm:h-11",
  };

  const iconSizes = {
    sm: 14,
    md: 16,
    lg: 18,
  };

  return (
    <button
      type="button"
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      onClick={onClick}
      aria-label={ariaLabel}
      {...props}
    >
      <Icon
        className={`w-[${iconSizes[size]}px] h-[${iconSizes[size]}px] sm:w-[${
          iconSizes[size] + 2
        }px] sm:h-[${iconSizes[size] + 2}px]`}
        aria-hidden="true"
      />
    </button>
  );
}
