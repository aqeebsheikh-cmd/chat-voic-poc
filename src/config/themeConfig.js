/**
 * Example Theme Configurations
 *
 * Copy any of these configurations and pass them to MainLayout
 * or modify the defaultConfig in MainLayout.jsx
 */

// Default Pink Theme (Current)
export const defaultTheme = {
  primaryColor: "#ec4899",
  secondaryColor: "#6b7280",
  logoUrl: null,
  appName: "perplex:",
  samplePrompts: ["Tell me a joke", "What's the weather?", "How are you?"],
  user: {
    name: "Danny Berendsen",
    email: "danny.berendsen@perplex.nl",
    avatar: null,
  },
  team: {
    name: "Team Meteor",
    icon: "users",
  },
};

// Blue Professional Theme
export const blueTheme = {
  primaryColor: "#3b82f6",
  secondaryColor: "#1e40af",
  logoUrl: null,
  appName: "BlueChat",
  samplePrompts: [
    "Analyze market trends",
    "Generate a report",
    "Schedule a meeting",
  ],
  user: {
    name: "John Doe",
    email: "john.doe@company.com",
    avatar: null,
  },
  team: {
    name: "Sales Team",
    icon: "users",
  },
};

// Green Corporate Theme
export const greenTheme = {
  primaryColor: "#059669",
  secondaryColor: "#047857",
  logoUrl: null,
  appName: "EcoChat",
  samplePrompts: [
    "Sustainability tips",
    "Carbon footprint data",
    "Green initiatives",
  ],
  user: {
    name: "Sarah Green",
    email: "sarah.green@eco.com",
    avatar: null,
  },
  team: {
    name: "Environmental Team",
    icon: "users",
  },
};

// Purple Creative Theme
export const purpleTheme = {
  primaryColor: "#8b5cf6",
  secondaryColor: "#6d28d9",
  logoUrl: null,
  appName: "CreativeAI",
  samplePrompts: [
    "Generate creative ideas",
    "Design a logo concept",
    "Write a tagline",
  ],
  user: {
    name: "Alex Designer",
    email: "alex@creative.studio",
    avatar: null,
  },
  team: {
    name: "Design Team",
    icon: "users",
  },
};

// Orange Energy Theme
export const orangeTheme = {
  primaryColor: "#f97316",
  secondaryColor: "#ea580c",
  logoUrl: null,
  appName: "EnergyBot",
  samplePrompts: ["Latest energy news", "Efficiency tips", "Cost analysis"],
  user: {
    name: "Mike Power",
    email: "mike@energy.co",
    avatar: null,
  },
  team: {
    name: "Energy Team",
    icon: "users",
  },
};

// Red Alert Theme
export const redTheme = {
  primaryColor: "#ef4444",
  secondaryColor: "#dc2626",
  logoUrl: null,
  appName: "AlertChat",
  samplePrompts: ["Check system status", "View alerts", "Emergency protocols"],
  user: {
    name: "Alert Manager",
    email: "manager@alerts.com",
    avatar: null,
  },
  team: {
    name: "Operations Team",
    icon: "users",
  },
};

// Teal Medical Theme
export const tealTheme = {
  primaryColor: "#14b8a6",
  secondaryColor: "#0d9488",
  logoUrl: null,
  appName: "MediChat",
  samplePrompts: [
    "Medical guidelines",
    "Patient information",
    "Treatment options",
  ],
  user: {
    name: "Dr. Smith",
    email: "dr.smith@medical.com",
    avatar: null,
  },
  team: {
    name: "Medical Team",
    icon: "users",
  },
};

// Indigo Tech Theme
export const indigoTheme = {
  primaryColor: "#6366f1",
  secondaryColor: "#4f46e5",
  logoUrl: null,
  appName: "TechAI",
  samplePrompts: ["Code review", "Debug assistance", "Architecture advice"],
  user: {
    name: "Developer",
    email: "dev@tech.io",
    avatar: null,
  },
  team: {
    name: "Dev Team",
    icon: "users",
  },
};

// Usage Example:
//
// import { blueTheme } from './config/themeConfig';
//
// function App() {
//   return (
//     <MainLayout config={blueTheme}>
//       <ChatPage />
//     </MainLayout>
//   );
// }
