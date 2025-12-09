import { useState } from "react";
import { MessageCircle, Send, Mic } from "lucide-react";
import ChatFeedbackBar from "./ChatFeedbackBar";
import { useChatContext, useTheme } from "../../context/AppContext";
import MessageFeedbackModal from "./MessageFeedbackModal";
import useSpeechToText from "../../hooks/useSpeechToText";
import VoiceConversationButton from "./VoiceConversationButton";

export default function InputBar({ onSend, disabled, messages }) {
  const [value, setValue] = useState("");
  const { showFeedback, setShowFeedback } = useChatContext();
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [isPositive, setIsPositive] = useState(true);
  const { primaryColor } = useTheme();
  const { chatId } = useChatContext();

  console.log("InputBar chatId:", chatId);

  // Speech-to-text hook
  const { isListening, startListening } = useSpeechToText({
    lang: "nl-NL", // Change to "en-US" for English or other language codes
    onTranscript: (transcript) => {
      setValue((prev) => prev + (prev ? " " : "") + transcript);
    },
  });

  const handleSend = (e) => {
    e?.preventDefault?.();
    if (!value.trim() || disabled) return;
    onSend(value.trim());
    setValue("");
  };

  // Helper to darken color for hover
  const darkenColor = (hex, percent = 10) => {
    const num = parseInt(hex.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) - amt;
    const G = ((num >> 8) & 0x00ff) - amt;
    const B = (num & 0x0000ff) - amt;
    return (
      "#" +
      (
        0x1000000 +
        (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
        (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
        (B < 255 ? (B < 1 ? 0 : B) : 255)
      )
        .toString(16)
        .slice(1)
    );
  };

  const getPlaceholderText = () => {
    if (isListening) {
      return "Luisterend... Spreek nu!"; // Dutch for "Listening... Speak now!"
    }
    return "Je kan me alles vragen"; // Original placeholder
  };

  return (
    <div className="flex flex-col items-center justify-center w-full space-y-3 sm:space-y-4">
      {/* Feedback Bar */}
      {showFeedback && (
        <ChatFeedbackBar
          onClose={() => setShowFeedback(false)}
          setShowFeedbackModal={setShowFeedbackModal}
          setIsPositive={setIsPositive}
        />
      )}

      {/* Screen reader announcement for listening status */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {isListening ? "Microphone is listening, speak now" : ""}
      </div>

      {/* Input Form */}
      <form
        role="search"
        aria-label="Chat message input"
        className="flex items-center w-full bg-white rounded-full shadow-md px-1.5 py-1.5 sm:px-2 sm:py-2 border border-gray-300"
        onSubmit={handleSend}
      >
        {/* Left icon (Lucide MessageCircle) */}
        <span className="ml-1 mr-2 sm:mr-4 text-gray-400" aria-hidden="true">
          <MessageCircle className="w-5 h-5 sm:w-[26px] sm:h-[26px]" />
        </span>
        {/* Input */}
        <input
          type="text"
          className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400 text-sm sm:text-base"
          placeholder={getPlaceholderText()}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          disabled={disabled}
          aria-label="Type your message"
          aria-describedby={isListening ? "listening-status" : undefined}
        />
        {/* Mic button */}
        <button
          type="button"
          className="ml-2 sm:ml-3 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-visible"
          style={{
            border: `2px solid ${primaryColor}`,
            color: isListening ? "white" : primaryColor,
            backgroundColor: isListening ? primaryColor : "transparent",
          }}
          onMouseEnter={(e) => {
            if (!disabled && !isListening) {
              e.currentTarget.style.backgroundColor = primaryColor;
              e.currentTarget.style.color = "white";
            }
          }}
          onMouseLeave={(e) => {
            if (!disabled && !isListening) {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = primaryColor;
            }
          }}
          disabled={disabled}
          onClick={startListening}
          title={isListening ? "Listening..." : "Click to speak"}
          aria-label={
            isListening ? "Listening, click to stop" : "Start voice input"
          }
          aria-pressed={isListening}
        >
          {/* Ripple effect when listening */}
          {isListening && (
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
          <Mic
            className={`w-4 h-4 sm:w-[18px] sm:h-[18px] relative z-10 ${
              isListening ? "animate-pulse" : ""
            }`}
            aria-hidden="true"
          />
        </button>
        {/* Send button */}
        <button
          type="submit"
          className="ml-2 sm:ml-3 w-8 h-8 sm:w-10 sm:h-10 rounded-full text-white flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: disabled ? primaryColor : primaryColor,
            opacity: disabled ? 0.5 : 1,
          }}
          onMouseEnter={(e) => {
            if (!disabled)
              e.currentTarget.style.backgroundColor = darkenColor(primaryColor);
          }}
          onMouseLeave={(e) => {
            if (!disabled) e.currentTarget.style.backgroundColor = primaryColor;
          }}
          disabled={disabled || isListening}
          aria-label="Send message"
        >
          <Send
            className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
            aria-hidden="true"
          />
        </button>

        {/* Voice Conversation Button - Dynamic conversation mode */}
        <div className="ml-2 sm:ml-3">
          <VoiceConversationButton
            onSendMessage={onSend}
            chatId={chatId}
            messages={messages}
            disabled={disabled}
          />
        </div>
      </form>
      {/* Feedback Modal */}
      {showFeedbackModal && (
        <MessageFeedbackModal
          isPositive={isPositive}
          onClose={() => setShowFeedbackModal(false)}
          chatFeedaback={true}
        />
      )}
    </div>
  );
}
