# Chatbot UI

A modern, responsive chatbot interface built with React, Vite, and TailwindCSS. This application provides a clean chat interface with support for markdown rendering, code syntax highlighting, and real-time interactions.

## Features

- 🎨 Modern UI with TailwindCSS and shadcn/ui components
- 💬 Real-time chat interface with message bubbles
- 📝 Markdown support with syntax highlighting for code blocks
- 🎯 Sample prompts for quick interactions
- 📱 Fully responsive design
- 🔄 Proxy server for secure API communication
- ✨ Smooth animations and transitions
- 🎤 **Manual Speech-to-Text**: Click mic button to dictate messages
- 🔊 **Manual Text-to-Speech**: Click speaker button to hear bot responses
- 🗣️ **Dynamic Voice Conversation**: Hands-free continuous conversation mode with auto-send and auto-read responses (NEW!)
- ♿ Full accessibility support with ARIA labels and keyboard navigation

## Tech Stack

- **Frontend Framework:** React 19.2.0
- **Build Tool:** Vite 7.2.2
- **Styling:** TailwindCSS 3.4.14
- **UI Components:** Radix UI & shadcn/ui
- **Markdown Rendering:** react-markdown with rehype-highlight
- **HTTP Client:** Axios
- **Icons:** Lucide React

## Prerequisites

- Node.js (v16 or higher recommended)
- npm or yarn package manager

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd chatbot-ui
```

2. Install dependencies:

```bash
npm install
```

## Running the Application

⚠️ **IMPORTANT: You must run the proxy server before starting the application!**

### Step 1: Start the Proxy Server

The proxy server runs on port 5001 and handles API requests to the chatbot backend.

```bash
node proxy-server.cjs
```

You should see: `Proxy server running on http://localhost:5001`

### Step 2: Start the Development Server

In a **separate terminal**, run:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or another port if 5173 is in use).

## Available Scripts

- `npm run dev` - Start the development server with hot module replacement
- `npm run build` - Build the application for production
- `npm run preview` - Preview the production build locally
- `npm run lint` - Run ESLint to check code quality

## Project Structure

```
chatbot-ui/
├── public/              # Static assets
├── src/
│   ├── assets/          # Images and other assets
│   ├── components/
│   │   └── ui/          # UI components (buttons, cards, chat components)
│   ├── hooks/           # Custom React hooks (chat logic)
│   ├── lib/             # Utility functions
│   ├── pages/           # Page components
│   ├── App.jsx          # Main App component
│   ├── main.jsx         # Application entry point
│   └── index.css        # Global styles
├── proxy-server.cjs     # Proxy server for API requests
├── vite.config.js       # Vite configuration
├── tailwind.config.js   # TailwindCSS configuration
└── package.json         # Project dependencies

```

## Key Components

- **ChatWindow**: Main chat interface container
- **MessageBubble**: Individual chat message display with manual TTS
- **InputBar**: User input field with send button and manual STT
- **VoiceConversationButton**: Dynamic voice conversation mode (NEW!)
- **SamplePrompts**: Predefined prompts for quick interactions
- **ChatFeedbackBar**: Feedback and action buttons
- **Sidebar**: Navigation and additional options

## Voice Features

### Manual Controls

- **Speech-to-Text**: Click the microphone button in the input bar to dictate a single message
- **Text-to-Speech**: Click the speaker button on bot messages to hear them read aloud

### Dynamic Voice Conversation (NEW!)

- **Hands-free mode**: Click the special voice conversation button (second mic icon)
- **Auto-send**: Automatically sends your message after 2 seconds of silence
- **Auto-read**: Automatically reads bot responses out loud
- **Continuous**: Keeps listening after each response for natural conversation flow
- **Visual feedback**: See real-time transcript and status indicators

For detailed documentation, see [VOICE_CONVERSATION_FEATURE.md](VOICE_CONVERSATION_FEATURE.md)

## Configuration

### Proxy Server

The proxy server (`proxy-server.cjs`) runs on port **5001** and forwards requests to the Retool API. The configuration is in the file:

```javascript
const PORT = 5001;
const apiUrl = "https://api.retool.com/v1/workflows/.../startTrigger";
```

### Vite Configuration

The Vite dev server is configured in `vite.config.js` to run on port **5173** by default.

## Building for Production

1. Ensure the proxy server configuration is correct for your production environment
2. Build the application:

```bash
npm run build
```

3. The built files will be in the `dist/` directory
4. Preview the production build:

```bash
npm run preview
```

## Troubleshooting

### Port Already in Use

If port 5001 or 5173 is already in use:

- For the proxy server: Change the `PORT` constant in `proxy-server.cjs`
- For the dev server: Vite will automatically use the next available port

### Proxy Connection Issues

If the chat doesn't work:

1. Verify the proxy server is running on port 5001
2. Check the browser console for CORS or network errors
3. Ensure the API key and URL in `proxy-server.cjs` are correct

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is private and proprietary.

## Support

For issues or questions, please open an issue in the repository.
