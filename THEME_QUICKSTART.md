# Theme Configuration - Quick Start

## Overview

The chatbot UI now supports dynamic theming through a centralized configuration system. All colors, branding, and content can be customized without touching individual components.

## Quick Configuration

### 1. Basic Color Change

Edit `src/components/layout/MainLayout.jsx`:

```javascript
const defaultConfig = {
  primaryColor: "#your-color-here", // Change this!
  // ... rest of config
};
```

### 2. Change Logo

```javascript
const defaultConfig = {
  logoUrl: "https://your-domain.com/logo.png", // Add logo URL
  appName: "Your App Name", // Or use text logo
  // ...
};
```

### 3. Update Sample Prompts

```javascript
const defaultConfig = {
  samplePrompts: ["Your prompt 1", "Your prompt 2", "Your prompt 3"],
  // ...
};
```

## Use Pre-built Themes

Import and use pre-built themes from `src/config/themeConfig.js`:

```javascript
// App.jsx
import { blueTheme, greenTheme } from "./config/themeConfig";

<MainLayout config={blueTheme}>
  <ChatPage />
</MainLayout>;
```

Available themes:

- `defaultTheme` - Pink (current)
- `blueTheme` - Professional blue
- `greenTheme` - Corporate green
- `purpleTheme` - Creative purple
- `orangeTheme` - Energetic orange
- `redTheme` - Alert red
- `tealTheme` - Medical teal
- `indigoTheme` - Tech indigo

## What Gets Themed?

### Primary Color is used in:

✅ Header team selector background
✅ User message bubbles
✅ Send button
✅ Active badges/pills
✅ Connector lines
✅ Sample prompt hover states

### Logo/Branding:

✅ Header logo display
✅ App name

### Sample Prompts:

✅ Quick action buttons below input

### User/Team Info:

✅ Header user profile
✅ Header team selector

## Full Documentation

See `THEME_GUIDE.md` for comprehensive configuration options and examples.

## Example: Corporate Blue Theme

```javascript
const corporateConfig = {
  primaryColor: "#3b82f6",
  secondaryColor: "#1e40af",
  logoUrl: "https://mycompany.com/logo.png",
  appName: "Corporate AI Assistant",
  samplePrompts: [
    "Draft an email",
    "Schedule a meeting",
    "Summarize this document",
  ],
  user: {
    name: "John Smith",
    email: "john.smith@company.com",
    avatar: "https://mycompany.com/avatars/john.jpg",
  },
  team: {
    name: "Sales Team",
    icon: "users",
  },
};
```

## Load Config from API

```javascript
// App.jsx
import { useState, useEffect } from "react";
import MainLayout from "./components/layout/MainLayout";
import ChatPage from "./pages/ChatPage";

function App() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    fetch("/api/theme-config")
      .then((res) => res.json())
      .then(setConfig);
  }, []);

  if (!config) return <div>Loading...</div>;

  return (
    <MainLayout config={config}>
      <ChatPage />
    </MainLayout>
  );
}
```

## Tips

1. **Use Hex Colors**: Always use 6-digit hex codes (e.g., "#ec4899")
2. **Test Contrast**: Ensure text is readable on your chosen colors
3. **Brand Consistency**: Match your company's brand guidelines
4. **Keep it Simple**: Start with just changing the primary color
5. **Test Responsive**: Check how colors look on different screen sizes

## Need Help?

- Full guide: `THEME_GUIDE.md`
- Architecture docs: `ARCHITECTURE.md`
- Example themes: `src/config/themeConfig.js`
