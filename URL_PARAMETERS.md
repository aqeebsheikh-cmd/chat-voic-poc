# URL Parameters Configuration

## Overview

The chatbot application now supports dynamic configuration through URL parameters. This allows multiple tenants and teams to use the same deployment with their own configuration.

## Required Parameters

The application requires two URL parameters to function:

- `tenantId` - The unique identifier for the tenant/organization
- `teamId` - The unique identifier for the team within the tenant

## URL Format

```
https://your-domain.com/?tenantId=YOUR_TENANT_ID&teamId=YOUR_TEAM_ID
```

### Example

```
https://your-domain.com/?tenantId=8918db93-ae09-4f2a-bac8-57b220384871&teamId=28c5883c-cbf3-46b0-8314-4ef36d47e308
```

## Behavior

### ✅ Valid URL (with both parameters)

- Application loads normally
- Fetches chat history for the specified tenant/team
- All API calls use the provided IDs

### ❌ Missing Parameters

- Shows a user-friendly error page
- Displays the expected URL format
- Prevents application from loading incorrectly

## Features

- **No localStorage** - IDs are read fresh from URL each time
- **Multi-tenant support** - Each tenant/team can have their own URL
- **Shareable URLs** - Users can bookmark or share specific configurations
- **iframe-friendly** - Works great when embedded in other applications

## For Developers

### Accessing IDs in Components

```javascript
import { useConfig } from "@/context";

function MyComponent() {
  const { tenantId, teamId, apiUrl } = useConfig();

  // Use the IDs in your component
}
```

### Accessing Through Full Context

```javascript
import { useAppContext } from "@/context";

function MyComponent() {
  const { tenantId, teamId } = useAppContext();

  // Use the IDs
}
```

## Testing Locally

During development, you can test with:

```
http://localhost:5173/?tenantId=test-tenant&teamId=test-team
```

## Migration Notes

- Old hardcoded `tenantId` and `teamId` in `defaultConfig` are now ignored
- All API calls have been updated to use the dynamic values
- The `fetchChatHistory` function validates IDs before making requests
