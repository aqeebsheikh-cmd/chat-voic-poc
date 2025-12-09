// VoiceConversationButton.jsx
import { useEffect, useRef } from "react";
import { Radio, PhoneOff, RefreshCw } from "lucide-react";
import useVoiceConversation from "../../hooks/useVoiceConversation";
import useAutoTextToSpeech from "../../hooks/useAutoTextToSpeech";
import { useTheme, useChatContext, useChat } from "../../context/AppContext";

/**
 * VoiceConversationButton
 *
 * - toggles voice conversation mode
 * - listens, debounces final transcription, automatically sends
 * - on bot response: pauses listening, speaks the last bot message, then resumes listening
 *
 * Note: This component uses useVoiceConversation's pauseListening/resumeListening to avoid killing the mode.
 */
export default function VoiceConversationButton({
  onSendMessage,
  chatId,
  messages = [],
  disabled = false,
}) {
  const { primaryColor } = useTheme();
  console.log("VoiceButton chatId:", chatId);
  const {
    isActive,
    isListening,
    isThinking,
    transcript,
    error,
    startConversation,
    stopConversation,
    pauseListening,
    resumeListening,
    toggleConversation,
    notifyResponseReceived,
  } = useVoiceConversation({
    lang: "nl-NL",
    debounceTime: 1000,
    onSendMessage,
    onError: (err) => {
      console.error("VoiceConversation error:", err);
    },
  });

  const tts = useAutoTextToSpeech({ lang: "nl-NL", rate: 1.15 });

  // detect new bot messages and speak them
  const prevLenRef = useRef(messages ? messages.length : 0);
  const speakingRef = useRef(false);
  const prevChatIdRef = useRef(chatId);
  const ttsRef = useRef(tts); // Keep reference to TTS

  // Update TTS ref when it changes
  useEffect(() => {
    ttsRef.current = tts;
  }, [tts]);

  // Stop voice conversation only when switching between two valid (non-null) chat IDs.
  // This avoids stopping during the null -> id transition for brand-new chats.
  useEffect(() => {
    const prevId = prevChatIdRef.current;
    const currId = chatId;

    // Debug logging to trace transitions
    console.log(
      "[VoiceButton] chatId change:",
      { prevId, currId, isActive },
      "shouldStop:",
      !!(prevId && currId && prevId !== currId && isActive)
    );

    // Only stop if both previous and current IDs are set and different
    if (prevId && currId && prevId !== currId && isActive) {
      // Stop TTS if speaking
      if (ttsRef.current) {
        try {
          ttsRef.current.stop();
        } catch (e) {
          console.error("Failed to stop TTS on chat switch:", e);
        }
      }
      stopConversation();
    }

    // Always update the ref to the latest chatId (including null)
    prevChatIdRef.current = currId;
  }, [chatId, isActive, stopConversation]);

  useEffect(() => {
    // Only process if voice mode is active
    if (!isActive) {
      prevLenRef.current = messages ? messages.length : 0;
      return;
    }

    const prevLen = prevLenRef.current;
    const currLen = messages ? messages.length : 0;

    if (currLen > prevLen) {
      const last = messages[messages.length - 1];
      if (last && last.sender === "bot" && last.text) {
        // Mark that response arrived for the voice hook
        notifyResponseReceived();

        (async () => {
          // Prevent overlapping speech
          if (speakingRef.current) return;
          speakingRef.current = true;

          try {
            console.log(
              "[VoiceButton] Starting TTS - isActive:",
              isActive,
              "isListening:",
              isListening
            );

            // Small delay to ensure mic is stopped (recognition already paused by hook)
            await new Promise((r) => setTimeout(r, 200));

            // Speak the bot message
            console.log(
              "[VoiceButton] Speaking:",
              last.text.substring(0, 50) + "..."
            );
            await tts.speak(last.text);

            console.log(
              "[VoiceButton] TTS completed, waiting before resume..."
            );
            // Small delay before potentially resuming to ensure browser is ready
            await new Promise((r) => setTimeout(r, 150));

            // If this was a brand-new chat (prev chatId was null), wait briefly for chatId to be set
            // to avoid the next transcript sending with a null chatId and creating a second new chat.
            if (prevChatIdRef.current == null && chatId == null) {
              const maxWaitMs = 800; // keep user experience snappy
              const start = Date.now();
              while (chatId == null && Date.now() - start < maxWaitMs) {
                // Yield to event loop for a moment
                await new Promise((r) => setTimeout(r, 50));
              }
              console.log("[VoiceButton] Post-TTS chatId wait done:", chatId);
            }

            // Resume listening - hook will check if mode is still active
            console.log("[VoiceButton] Calling resumeListening()...");
            resumeListening();
            console.log("[VoiceButton] resumeListening() called");
          } catch (e) {
            console.error("TTS error:", e);
            // On error, still try to resume
            try {
              resumeListening();
            } catch (resumeErr) {
              console.error("Failed to resume after TTS error:", resumeErr);
            }
          } finally {
            speakingRef.current = false;
          }
        })();
      }
    }

    prevLenRef.current = currLen;
  }, [messages, isActive, notifyResponseReceived, tts, resumeListening]);

  function handleToggle() {
    if (disabled) return;

    // If stopping, also stop any ongoing TTS
    if (isActive) {
      if (ttsRef.current) {
        ttsRef.current.stop();
      }
      speakingRef.current = false; // Reset speaking flag
    }

    toggleConversation();
  }

  return (
    <div className="relative">
      {/* Main Voice Conversation Button */}
      <button
        type="button"
        className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg overflow-visible"
        style={{
          backgroundColor: isActive ? primaryColor : "white",
          border: `2px solid ${primaryColor}`,
          color: isActive ? "white" : primaryColor,
        }}
        onMouseEnter={(e) => {
          if (!disabled && !isActive) {
            e.currentTarget.style.backgroundColor = primaryColor;
            e.currentTarget.style.color = "white";
          }
        }}
        onMouseLeave={(e) => {
          if (!disabled && !isActive) {
            e.currentTarget.style.backgroundColor = "white";
            e.currentTarget.style.color = primaryColor;
          }
        }}
        disabled={disabled}
        onClick={handleToggle}
        title={
          isActive
            ? "Stop voice conversation"
            : "Start dynamic voice conversation"
        }
        aria-label={
          isActive
            ? "Stop voice conversation mode"
            : "Start voice conversation mode"
        }
        aria-pressed={isActive}
      >
        {/* Ripple effects when listening */}
        {isActive && isListening && (
          <>
            <span
              className="absolute inset-0 rounded-full opacity-75"
              style={{
                backgroundColor: primaryColor,
                animation: "ping 2s cubic-bezier(0, 0, 0.2, 1) infinite",
              }}
            />
            <span
              className="absolute inset-0 rounded-full opacity-50"
              style={{
                backgroundColor: primaryColor,
                animation: "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
              }}
            />
          </>
        )}

        {/* Icon */}
        {isThinking ? (
          <RefreshCw
            className="w-5 h-5 sm:w-6 sm:h-6 relative z-10 animate-spin"
            aria-hidden="true"
          />
        ) : isActive ? (
          <PhoneOff
            className="w-5 h-5 sm:w-6 sm:h-6 relative z-10"
            aria-hidden="true"
          />
        ) : (
          <Radio
            className="w-5 h-5 sm:w-6 sm:h-6 relative z-10"
            aria-hidden="true"
          />
        )}
      </button>

      {/* Status Indicator Dot */}
      {isActive && (
        <span
          className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white"
          style={{
            backgroundColor: isListening
              ? "#10b981"
              : isThinking
              ? "#f59e0b"
              : "#6b7280",
          }}
          aria-hidden="true"
        />
      )}

      {/* Transcript Display */}
      {isActive && transcript && (
        <div
          className="absolute bottom-full mb-3 right-0 bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-2xl border-2 px-4 py-3 max-w-sm min-w-[200px] backdrop-blur-sm"
          style={{
            borderColor: primaryColor,
          }}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-2">
            <div className="flex-shrink-0 mt-0.5">
              <div
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: primaryColor }}
              />
            </div>
            <p className="text-sm font-medium text-gray-800 break-words leading-relaxed">
              {transcript}
            </p>
          </div>
        </div>
      )}

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {isActive && isListening && "Voice conversation active, listening"}
        {isActive && isThinking && "Processing your message"}
        {!isActive && "Voice conversation stopped"}
      </div>
    </div>
  );
}
