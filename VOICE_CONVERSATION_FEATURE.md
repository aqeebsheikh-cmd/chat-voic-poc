# Dynamic Voice Conversation Feature

## Overview

A new **hands-free voice conversation mode** that enables continuous speech-to-text with automatic response reading. This feature works alongside the existing manual TTS/STT controls.

## Features

### 🎤 Continuous Speech Recognition

- Automatically listens for user speech continuously
- Real-time transcript display
- Debounced message sending (2 seconds of silence triggers send)
- Visual feedback with ripple animations

### 🔊 Automatic Response Reading

- Automatically reads bot responses using TTS
- Optimized for Dutch language
- Smooth transitions between listening and speaking

### 💬 Status Indicators

- **Green dot**: Actively listening
- **Orange dot**: Processing/thinking
- **Gray dot**: Inactive
- Real-time transcript popup
- "Thinking..." indicator with animated dots

## Components

### 1. `VoiceConversationButton.jsx`

**Location**: `src/components/ui/VoiceConversationButton.jsx`

Main UI component for the voice conversation toggle button.

**Props**:

- `onSendMessage` - Callback function to send messages
- `messages` - Array of messages (for auto TTS)
- `disabled` - Whether the button is disabled

**Visual Features**:

- Large circular button with mic icon
- Color changes based on state (active/inactive)
- Ripple animation when listening
- Loading spinner when thinking
- Transcript popup
- Status indicator dot

### 2. `useVoiceConversation.js`

**Location**: `src/hooks/useVoiceConversation.js`

Custom hook managing the voice conversation logic.

**Configuration Options**:

```javascript
{
  lang: "nl-NL",           // Language code
  debounceTime: 2000,      // Time in ms before sending (2 seconds)
  onSendMessage: fn,       // Callback to send message
  onError: fn              // Error callback
}
```

**Returns**:

```javascript
{
  isActive, // Is conversation mode active
    isListening, // Is currently listening to speech
    isThinking, // Is processing/sending message
    transcript, // Current transcript text
    error, // Error message if any
    startConversation, // Start conversation mode
    stopConversation, // Stop conversation mode
    toggleConversation; // Toggle conversation mode
}
```

**Key Features**:

- Continuous speech recognition
- Automatic restart after message sent
- Debounced transcript processing
- Error handling and recovery
- Auto-resume after processing

### 3. `useAutoTextToSpeech.js`

**Location**: `src/hooks/useAutoTextToSpeech.js`

Custom hook for automatically reading bot responses.

**Configuration Options**:

```javascript
{
  messages: [],          // Array of messages
  enabled: false,        // Whether auto TTS is enabled
  lang: "nl-NL",        // Language code
  rate: 1.15            // Speech rate
}
```

**Features**:

- Automatically detects new bot messages
- Cleans text for better pronunciation (removes markdown, HTML, etc.)
- Uses Dutch voices when available
- Prevents duplicate readings

## User Flow

1. **User clicks voice conversation button**

   - Button turns active (filled with primary color)
   - Green status dot appears
   - Microphone starts listening

2. **User speaks**

   - Real-time transcript appears in popup
   - Ripple animation shows active listening

3. **User pauses for 2 seconds**

   - Status changes to orange (thinking)
   - Message is sent automatically
   - "Thinking..." indicator appears

4. **Bot responds**

   - Response appears in chat
   - TTS automatically reads the response
   - System resumes listening after response

5. **Continuous conversation**

   - User can speak again immediately after bot finishes
   - Cycle repeats automatically

6. **User clicks button again to stop**
   - All processes stop
   - Button returns to inactive state

## Integration

The feature is integrated into `InputBar.jsx` without modifying existing functionality:

```jsx
<VoiceConversationButton
  onSendMessage={onSend}
  messages={messages}
  disabled={disabled}
/>
```

## Accessibility

- Full ARIA labels and roles
- Screen reader announcements for state changes
- Keyboard accessible (can toggle with Enter/Space)
- Visual indicators for deaf users
- Audio cues for blind users

## Configuration

### Debounce Time

Adjust the silence duration before sending:

```javascript
debounceTime: 2000; // 2 seconds (default)
```

### Language

Change the recognition and speech language:

```javascript
lang: "nl-NL"; // Dutch (default)
lang: "en-US"; // English
```

### Speech Rate

Adjust how fast the bot speaks:

```javascript
rate: 1.15; // Slightly faster (default for Dutch)
rate: 1.0; // Normal speed
```

## Browser Support

- **Chrome/Edge**: Full support
- **Safari**: Partial support (some voice features may vary)
- **Firefox**: Limited support for continuous recognition

## Error Handling

The system handles:

- No microphone access (shows alert)
- Browser not supported (shows alert)
- Network errors (auto-retry)
- No speech detected (continues listening)
- Recognition errors (graceful recovery)

## Differences from Manual Controls

| Feature          | Manual Mode                | Voice Conversation Mode    |
| ---------------- | -------------------------- | -------------------------- |
| Activation       | Click mic for each message | Toggle once, stays active  |
| Sending          | Manual click or Enter      | Auto-send after 2s silence |
| Response reading | Manual click on speaker    | Automatic reading          |
| Use case         | Precise, controlled input  | Hands-free conversation    |
| Best for         | Typing-like experience     | Natural conversation       |

## Usage Tips

1. **Best Results**: Speak clearly with natural pauses
2. **Stop Talking**: Pause for 2 seconds to trigger send
3. **Interruption**: Click button again to stop at any time
4. **Noise**: Use in quiet environment for best recognition
5. **Multitasking**: Perfect for hands-free operation

## Future Enhancements

Potential improvements:

- Wake word detection ("Hey Assistant")
- Custom debounce time setting in UI
- Voice activity detection (VAD) improvements
- Multi-language auto-detection
- Conversation history replay
- Voice command shortcuts

## Technical Notes

- Uses Web Speech API (SpeechRecognition)
- Uses Speech Synthesis API for TTS
- Fully React hooks-based architecture
- No external dependencies
- State management with refs for performance
- Cleanup on unmount to prevent memory leaks
