# Theme Configuration Guide

## Overview

The application now uses a centralized theme configuration system through React Context, making it easy to customize colors, branding, and content dynamically.

## Configuration Location

All theme configuration is defined in `MainLayout.jsx` and provided through `AppContext`.

## Available Configuration Options

### Theme Colors

```javascript
{
  primaryColor: "#ec4899",    // Main brand color (used for buttons, badges, user messages)
  secondaryColor: "#6b7280",  // Secondary color (currently gray-500)
}
```

### Branding

```javascript
{
  logoUrl: null,              // Image URL for logo, or null to show text logo
  appName: "perplex:",        // Text logo/app name
}
```

### Sample Prompts

```javascript
{
  samplePrompts: [
    "Tell me a joke",
    "What's the weather?",
    "How are you?",
  ],
}
```

### User Information

```javascript
{
  user: {
    name: "Danny Berendsen",
    email: "danny.berendsen@perplex.nl",
    avatar: null,             // URL for user avatar, or null for auto-generated
  },
}
```

### Team Information

```javascript
{
  team: {
    name: "Team Meteor",
    icon: "users",            // Icon identifier
  },
}
```

## How to Customize

### Option 1: Edit MainLayout.jsx

Modify the `defaultConfig` object in `MainLayout.jsx`:

```javascript
const defaultConfig = {
  primaryColor: "#your-color-here",
  secondaryColor: "#your-secondary-color",
  appName: "Your App Name",
  // ... other options
};
```

### Option 2: Pass Config from App.jsx

Pass configuration as a prop to MainLayout:

```javascript
// App.jsx
function App() {
  const customConfig = {
    primaryColor: "#3b82f6", // Blue
    appName: "MyApp",
    samplePrompts: ["Custom prompt 1", "Custom prompt 2", "Custom prompt 3"],
  };

  return (
    <MainLayout config={customConfig}>
      <ChatPage />
    </MainLayout>
  );
}
```

### Option 3: Load from API/Environment

Fetch configuration dynamically:

```javascript
// App.jsx
import { useState, useEffect } from "react";

function App() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    // Load config from API
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => setConfig(data));
  }, []);

  if (!config) return <div>Loading...</div>;

  return (
    <MainLayout config={config}>
      <ChatPage />
    </MainLayout>
  );
}
```

## Components Using Theme

### Components with Primary Color

- **Header**: Team selector background and icon
- **Sidebar**: Active badge border, connector lines
- **Badge**: Active state border and text color
- **InputBar**: Send button background
- **MessageBubble**: User message background
- **SamplePrompts**: Hover background

### Components with Logo

- **Header**: Logo display (image or text)

### Components with Sample Prompts

- **SamplePrompts**: Dynamic prompt buttons

### Components with User Info

- **Header**: User name, email, and avatar

### Components with Team Info

- **Header**: Team name display

## Using Context Hooks

### In Your Components

```javascript
import {
  useTheme,
  useBranding,
  useSamplePrompts,
  useUser,
  useTeam,
} from "../../context/AppContext";

function MyComponent() {
  // Get theme colors
  const { primaryColor, secondaryColor } = useTheme();

  // Get branding
  const { logoUrl, appName } = useBranding();

  // Get sample prompts
  const prompts = useSamplePrompts();

  // Get user info
  const user = useUser();

  // Get team info
  const team = useTeam();

  return <div style={{ color: primaryColor }}>{/* Your component */}</div>;
}
```

### Get Full Context

```javascript
import { useAppContext } from "../../context/AppContext";

function MyComponent() {
  const config = useAppContext();
  // Access all config: config.primaryColor, config.user, etc.
}
```

## Color Utilities

### Available Helper Functions

Located in `src/lib/colorUtils.js`:

```javascript
import {
  hexToRgb, // Convert hex to RGB object
  hexToRgbString, // Convert hex to Tailwind RGB string
  darkenColor, // Darken a color by percentage
  lightenColor, // Lighten a color by percentage
  hexToRgba, // Convert hex to RGBA with opacity
} from "../../lib/colorUtils";

// Usage examples
const rgb = hexToRgb("#ec4899"); // { r: 236, g: 72, b: 153 }
const rgbString = hexToRgbString("#ec4899"); // "236 72 153"
const darker = darkenColor("#ec4899", 10); // "#d6006a"
const lighter = lightenColor("#ec4899", 10); // "#ff62c8"
const rgba = hexToRgba("#ec4899", 0.5); // "rgba(236, 72, 153, 0.5)"
```

## Styling with Dynamic Colors

### Inline Styles (Recommended for Dynamic Colors)

```javascript
<div style={{ backgroundColor: primaryColor }}>Content</div>
```

### With Opacity

```javascript
const rgb = hexToRgb(primaryColor);
const primaryColorRgb = `${rgb.r} ${rgb.g} ${rgb.b}`;

<div
  style={{
    backgroundColor: `rgb(${primaryColorRgb} / 0.1)`,
    borderColor: `rgb(${primaryColorRgb} / 0.3)`,
  }}
>
  Content
</div>;
```

### Hover Effects

```javascript
<button
  style={{ backgroundColor: primaryColor }}
  onMouseEnter={(e) => {
    e.currentTarget.style.backgroundColor = darkenColor(primaryColor);
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.backgroundColor = primaryColor;
  }}
>
  Hover me
</button>
```

## Best Practices

1. **Use Context Hooks**: Always use the provided hooks instead of importing context directly
2. **Inline Styles for Colors**: Use inline styles for dynamic colors rather than Tailwind classes
3. **Fallback Colors**: Always provide fallback values for color conversions
4. **Performance**: Context updates will re-render all consuming components
5. **Type Safety**: Consider adding TypeScript for better config validation

## Examples

### Custom Blue Theme

```javascript
const blueTheme = {
  primaryColor: "#3b82f6", // Blue
  secondaryColor: "#1e40af", // Dark blue
  appName: "BlueChat",
  samplePrompts: [
    "Tell me about the ocean",
    "What's the weather in Miami?",
    "How's your day?",
  ],
};

<MainLayout config={blueTheme}>
  <ChatPage />
</MainLayout>;
```

### Corporate Theme with Logo

```javascript
const corporateTheme = {
  primaryColor: "#059669", // Green
  secondaryColor: "#047857", // Dark green
  logoUrl: "https://example.com/logo.png",
  appName: "Corporate AI",
  user: {
    name: "John Smith",
    email: "john.smith@company.com",
    avatar: "https://example.com/avatar.jpg",
  },
  team: {
    name: "Sales Team",
    icon: "briefcase",
  },
};
```

## Future Enhancements

- [ ] Dark mode support
- [ ] Multiple theme presets
- [ ] Theme builder UI
- [ ] CSS variable injection
- [ ] Theme persistence (localStorage)
- [ ] Animation customization
- [ ] Font customization
- [ ] Component size variants
