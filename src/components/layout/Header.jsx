import { ChevronDown, Menu } from "lucide-react";
import {
  useTheme,
  useBranding,
  useUser,
  useTeam,
  useChatHistory,
} from "../../context/AppContext";

export default function Header({ onMenuClick }) {
  const { primaryColor, dashboardHeaderColor } = useTheme();
  const { logoUrl, appName } = useBranding();
  const user = useUser();
  const { team } = useTeam();
  const { isInitialLoad } = useChatHistory();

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
    // Handle both formats: rgb(255, 255, 255) and rgb(255 255 255)
    const commaMatch = rgbStr.match(
      /rgb\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)/
    );
    const spaceMatch = rgbStr.match(
      /rgb\s*\(\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*\)/
    );

    const match = commaMatch || spaceMatch;
    return match
      ? {
          r: match[1],
          g: match[2],
          b: match[3],
        }
      : null;
  };

  // Helper to determine if a color is light or dark
  const isLightColor = (color) => {
    if (!color) return true; // Default to light (white background)

    let r, g, b;

    // Handle hex color
    if (color.startsWith("#")) {
      const rgb = hexToRgb(color);
      if (rgb) {
        r = rgb.r;
        g = rgb.g;
        b = rgb.b;
      }
    }
    // Handle rgb color
    else if (color.startsWith("rgb")) {
      const rgb = rgbStringToObj(color);
      if (rgb) {
        r = parseInt(rgb.r);
        g = parseInt(rgb.g);
        b = parseInt(rgb.b);
      }
    }

    if (r === undefined) return true; // Fallback to light

    // Calculate relative luminance
    // Formula: (0.299 * R + 0.587 * G + 0.114 * B) / 255
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    // If luminance > 0.5, it's a light color
    return luminance > 0.5;
  };

  const isHeaderLight = isLightColor(dashboardHeaderColor);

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

  // Skeleton loader for initial load
  if (isInitialLoad) {
    return (
      <header className="h-14 sm:h-16 bg-white border-b border-gray-200 px-3 sm:px-6 flex items-center justify-between">
        {/* Logo Skeleton */}
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="h-8 w-32 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-10 w-40 bg-gray-100 rounded-lg animate-pulse"></div>
        </div>

        {/* User Profile Skeleton */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right space-y-1">
            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-3 w-40 bg-gray-100 rounded animate-pulse"></div>
          </div>
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-200 animate-pulse"></div>
        </div>
      </header>
    );
  }

  return (
    <header
      role="banner"
      className="h-14 sm:h-16 border-b border-gray-200 px-3 sm:px-6 flex items-center justify-between"
      style={{ backgroundColor: dashboardHeaderColor || "#ffffff" }}
    >
      {/* Left Section: Hamburger + Logo */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Hamburger Menu - Mobile Only */}
        <button
          type="button"
          className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded="false"
        >
          <Menu size={24} className="text-gray-700" />
        </button>

        <div className="flex items-center gap-2">
          {logoUrl ? (
            <img src={logoUrl} alt={appName} className="h-8 sm:h-10" />
          ) : (
            <span
              className={`text-xl sm:text-2xl font-bold ${
                isHeaderLight ? "text-gray-900" : "text-white"
              }`}
            >
              {appName}
            </span>
          )}
        </div>

        {/* Team Selector */}
        {/* <div
          className="flex items-center gap-2 px-4 py-2 rounded-full border cursor-pointer transition"
          style={{
            backgroundColor: `rgb(${primaryColorRgb} / 0.1)`,
            borderColor: `rgb(${primaryColorRgb} / 0.3)`,
          }}
        >
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{ backgroundColor: primaryColor }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <span className="text-sm font-medium text-gray-700">{team.name}</span>
          <ChevronDown size={16} className="text-gray-500" />
        </div> */}
      </div>
      {/* User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden sm:block text-right">
          <div
            className={`text-xs sm:text-sm font-medium ${
              isHeaderLight ? "text-gray-900" : "text-white"
            }`}
          >
            {user.name}
          </div>
          <div
            className={`hidden sm:block text-xs ${
              isHeaderLight ? "text-gray-500" : "text-gray-300"
            }`}
          >
            {user.email}
          </div>
        </div>
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-300 overflow-hidden">
          <img
            src={
              user.avatar ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                user.name
              )}&background=6B7280&color=fff`
            }
            alt={`${user.name} profile picture`}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </header>
  );
}
