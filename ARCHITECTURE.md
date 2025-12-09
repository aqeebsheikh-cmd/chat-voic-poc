# UI Architecture Documentation

## Overview

The application has been restructured with a clear separation of concerns, following best practices for maintainability and scalability.

## Project Structure

```
src/
├── components/
│   ├── common/              # Reusable UI components
│   │   ├── IconButton.jsx   # Button with icon variants
│   │   ├── Badge.jsx        # Badge/Tag component with active states
│   │   └── index.js         # Barrel export
│   ├── layout/              # Layout components
│   │   ├── Header.jsx       # Top navigation with logo, team selector, user profile
│   │   ├── MainLayout.jsx   # Main app layout wrapper
│   │   └── index.js         # Barrel export
│   └── ui/                  # Feature-specific UI components
│       ├── Sidebar.jsx      # Chat history & team composition
│       ├── ChatWindow.jsx   # Message display area
│       ├── InputBar.jsx     # Message input with send button
│       ├── MessageBubble.jsx # Individual message bubble
│       ├── ChatFeedbackBar.jsx # Feedback UI
│       └── SamplePrompts.jsx # Quick action prompts
├── context/
│   ├── AppContext.jsx       # Global app state (theme, chat, config)
│   └── index.js             # Context exports
├── config/
│   └── themeConfig.js       # Pre-built theme configurations
├── lib/
│   ├── colorUtils.js        # Color manipulation utilities
│   └── utils.js             # General utilities
├── pages/
│   └── ChatPage.jsx         # Main chat page
└── App.jsx                  # Root component
```

## Component Hierarchy

```
App
└── MainLayout (with AppProvider)
    ├── Header (fixed top)
    ├── Sidebar (fixed left)
    └── ChatPage (main content)
        ├── ChatWindow
        │   └── MessageBubble (multiple)
        ├── InputBar
        │   └── ChatFeedbackBar (conditional)
        └── SamplePrompts (conditional)
```

## Key Components

### Layout Components

#### **MainLayout** (`components/layout/MainLayout.jsx`)

- Wraps the entire application
- Provides consistent header and sidebar across all pages
- Handles responsive layout structure
- Manages overflow behavior

#### **Header** (`components/layout/Header.jsx`)

- Logo display
- Team selector dropdown
- User profile with avatar and email
- Fixed at top of viewport

#### **Sidebar** (`components/ui/Sidebar.jsx`)

- Chat history section with scrollable list
- Team composition with hierarchical display
- Team settings button
- Fixed width (320px)
- Scrollable content

### Common Components

#### **IconButton** (`components/common/IconButton.jsx`)

Props:

- `icon`: Lucide icon component
- `onClick`: Click handler
- `variant`: 'default' | 'ghost' | 'primary'
- `size`: 'sm' | 'md' | 'lg'

#### **Badge** (`components/common/Badge.jsx`)

Props:

- `children`: Badge text
- `icon`: Optional icon
- `variant`: 'default' | 'outline'
- `active`: Boolean for active state styling
- `onClick`: Click handler

### UI Components

#### **MessageBubble** (`components/ui/MessageBubble.jsx`)

- Styled differently for user vs bot messages
- Bot messages include:
  - Action icons (Search, TrendingUp, BookHeart) on the left
  - Feedback icons (ThumbsUp, ThumbsDown, Clipboard) below
- Markdown rendering support
- Syntax highlighting for code blocks

#### **InputBar** (`components/ui/InputBar.jsx`)

- Message input field
- Send button (pink, circular)
- Integrated feedback bar
- Disabled state during bot typing

## Design Principles

### 1. **Separation of Concerns**

- Layout logic separated from page logic
- Reusable components in `common/`
- Feature-specific components in `ui/`

### 2. **Component Composition**

- Small, focused components
- Props-based customization
- No prop drilling (could add Context later if needed)

### 3. **Consistent Styling**

- Tailwind CSS for all styling
- Consistent spacing scale
- Reusable color scheme (gray, pink primary)
- Border radius: rounded-xl, rounded-2xl, rounded-full

### 4. **Responsive Design**

- Flexbox-based layout
- Responsive padding (px-8 lg:px-24)
- Max-width constraints for content
- Overflow handling at layout level

### 5. **Accessibility**

- Semantic HTML elements
- ARIA labels on icon buttons
- Keyboard navigation support
- Focus states on interactive elements

## Color Palette

- **Primary**: Pink (#ec4899 - pink-500)
- **Background**: Gray-50 (#f9fafb)
- **Cards**: White with gray-100 borders
- **Text**: Gray-900 (headings), Gray-700 (body), Gray-500 (muted)
- **User Messages**: Pink-500 background
- **Bot Messages**: Gray-100 background

## Best Practices Applied

1. **No Absolute Positioning**: All layouts use flexbox/grid for reliability
2. **Proper Overflow Management**: Scrolling handled at the right level
3. **Semantic Component Names**: Clear, descriptive naming
4. **Barrel Exports**: Clean import statements
5. **Consistent Props API**: Similar components have similar prop patterns
6. **No Magic Numbers**: Tailwind classes instead of arbitrary values
7. **Component Isolation**: Each component is self-contained

## Future Enhancements

1. **State Management**: Add Context API or Zustand for global state
2. **Theme System**: Add dark mode support
3. **Animation**: Add Framer Motion for transitions
4. **Virtualization**: For long chat histories
5. **Mobile Responsive**: Collapsible sidebar for mobile
6. **Error Boundaries**: Add error handling UI
7. **Loading States**: Skeleton screens for better UX
8. **Internationalization**: Add i18n support

## Usage Examples

### Using Layout in New Pages

```jsx
import { MainLayout } from "./components/layout";

function NewPage() {
  return (
    <MainLayout>
      <div>Your page content</div>
    </MainLayout>
  );
}
```

### Using Common Components

```jsx
import { IconButton, Badge } from "./components/common";
import { Settings, User } from "lucide-react";

function Example() {
  return (
    <>
      <IconButton icon={Settings} variant="primary" />
      <Badge icon={User} active>
        Team Leader
      </Badge>
    </>
  );
}
```
