import { useSamplePrompts, useTheme } from "../../context/AppContext";

export default function SamplePrompts({ onPrompt }) {
  const prompts = useSamplePrompts();
  const { primaryColor } = useTheme();

  // Helper to get RGB values from hex color
  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  };

  // Helper to get RGB values from rgb string
  const rgbStringToObj = (rgbStr) => {
    const match = rgbStr.match(
      /rgb\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)/
    );
    return match
      ? {
          r: match[1],
          g: match[2],
          b: match[3],
        }
      : null;
  };

  let primaryColorRgb = "";
  if (typeof primaryColor === "string") {
    if (primaryColor.startsWith("rgb")) {
      const rgbObj = rgbStringToObj(primaryColor);
      if (rgbObj) {
        primaryColorRgb = `${rgbObj.r} ${rgbObj.g} ${rgbObj.b}`;
      }
    } else if (primaryColor.startsWith("#") && primaryColor.length === 7) {
      const rgb = hexToRgb(primaryColor);
      if (rgb) {
        primaryColorRgb = `${rgb.r} ${rgb.g} ${rgb.b}`;
      }
    } else {
      // fallback: try hex conversion
      const rgb = hexToRgb(primaryColor);
      if (rgb) {
        primaryColorRgb = `${rgb.r} ${rgb.g} ${rgb.b}`;
      }
    }
  }

  // Icon mapping for prompts
  const icons = [
    <svg
      className="w-4 h-4 sm:w-5 sm:h-5 mt-1"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
      />
    </svg>,
    <svg
      className="w-4 h-4 sm:w-5 sm:h-5 mt-1"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
      />
    </svg>,
    <svg
      className="w-4 h-4 sm:w-5 sm:h-5 mt-1"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>,
  ];

  return (
    <div
      className="grid grid-cols-1 xl:grid-cols-3 gap-3 sm:gap-4 py-4 sm:py-6 px-2 sm:px-4"
      role="group"
      aria-label="Sample prompts"
    >
      {prompts.map((prompt, idx) => {
        const lines = prompt.split("\n");
        const firstLine = lines[0] || prompt;
        const remainingText = lines.slice(1).join("\n");

        return (
          <button
            key={idx}
            type="button"
            className="flex flex-col gap-2 px-4 py-4 sm:px-6 sm:py-5 text-sm sm:text-base bg-white rounded-2xl font-medium transition-all hover:shadow-md items-start"
            style={{
              backgroundColor: "#f6f6f6",
              color: "#555555",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = `rgb(${primaryColorRgb} / 0.05)`;
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#f6f6f6";
              e.currentTarget.style.transform = "translateY(0)";
            }}
            onClick={() => onPrompt(prompt)}
            aria-label={`Sample prompt: ${firstLine}`}
          >
            <div className="flex items-start gap-2 sm:gap-3 w-full">
              <div
                className="flex-shrink-0"
                style={{ color: "#555555" }}
                aria-hidden="true"
              >
                {icons[idx % icons.length]}
              </div>
              <span className="text-left">{firstLine}</span>
            </div>
            {remainingText && (
              <span className="text-left text-xs sm:text-sm">
                {remainingText}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
