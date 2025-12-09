import React from "react";

import MessageFeedbackModal from "./MessageFeedbackModal";

import {
  Search,
  Clipboard,
  TrendingUp,
  BookHeart,
  ThumbsUp,
  ThumbsDown,
  Volume2,
  Pause,
  Play,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { useChatContext, useTheme } from "../../context/AppContext";
import useTextToSpeech from "../../hooks/useTextToSpeech";

export default function MessageBubble({
  sender,
  text,
  isBotTyping,
  isFirstMessage = false,
  chat_id,
  id,
  isLiked,
  isDisliked,
}) {
  const isUser = sender === "user";
  const { primaryColor } = useTheme();
  const [showFeedbackModal, setShowFeedbackModal] = React.useState(false);
  const [isPositive, setIsPositive] = React.useState(true);

  const { handleMessageFeedback, addMessageComment } = useChatContext();
  const { isSpeaking, isPaused, isSupported, toggle, stop } = useTextToSpeech();

  return (
    <div
      className="flex flex-col mb-4 sm:mb-6"
      role="article"
      aria-label={`${isUser ? "Your" : "Assistant"} message`}
    >
      <div
        className={`relative max-w-[95%] md:max-w-[80%] px-4 sm:px-5 py-2.5 sm:py-3 shadow-sm ${
          isUser
            ? "text-white self-end rounded-3xl rounded-br-md"
            : "bg-gray-100 text-gray-800 self-start rounded-3xl rounded-bl-md"
        }`}
        style={isUser ? { backgroundColor: primaryColor } : {}}
      >
        {/* Bot Action Icons - Desktop: Left Side, Mobile: Below */}
        {!isUser && !isBotTyping && !isFirstMessage && (
          <div className="hidden md:flex absolute -left-12 top-0 flex-col gap-2">
            {[Search, TrendingUp, BookHeart].map((Icon, idx) => (
              <button
                key={idx}
                type="button"
                className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-gray-700 hover:bg-gray-600 shadow-sm transition"
                title={Icon.name}
                aria-label={
                  Icon === Search
                    ? "Search related content"
                    : Icon === TrendingUp
                    ? "View trending topics"
                    : "Save to favorites"
                }
              >
                <Icon
                  size={14}
                  className="text-white md:w-4 md:h-4"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        )}

        {/* Message Content */}
        <div
          className={`prose prose-sm max-w-none ${
            isUser ? "prose-invert" : ""
          }`}
        >
          {isBotTyping ? (
            <>{text}</>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
            >
              {typeof text === "string" ? text : `${String(text)}`}
            </ReactMarkdown>
          )}
        </div>
      </div>

      {/* Mobile Action Icons - Below Message */}
      {!isUser && !isBotTyping && !isFirstMessage && (
        <div className="flex md:hidden gap-2 mt-2 ml-2">
          {[Search, TrendingUp, BookHeart].map((Icon, idx) => (
            <button
              key={idx}
              type="button"
              className="flex items-center justify-center w-7 h-7 rounded-full bg-gray-700 hover:bg-gray-600 shadow-sm transition"
              title={Icon.name}
              aria-label={
                Icon === Search
                  ? "Search related content"
                  : Icon === TrendingUp
                  ? "View trending topics"
                  : "Save to favorites"
              }
            >
              <Icon size={14} className="text-white" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {/* Bot Feedback Icons - Below Message */}
      {!isUser && !isBotTyping && !isFirstMessage && (
        <div className="flex gap-2 sm:gap-3 mt-2 ml-2">
          <button
            type="button"
            className={`flex items-center justify-center p-1 sm:p-1.5 rounded-lg transition ${
              isLiked ? "cursor-not-allowed" : "hover:bg-gray-100"
            }`}
            style={
              isLiked
                ? {
                    backgroundColor: `rgba(${primaryColor.replace(
                      /rgb\(|\)/g,
                      ""
                    )}, 0.15)`,
                  }
                : {}
            }
            title="Thumbs up"
            disabled={isLiked}
            aria-label={
              isLiked ? "You liked this message" : "Like this message"
            }
            aria-pressed={isLiked}
            onClick={() => {
              if (!isLiked) {
                handleMessageFeedback(chat_id, id, true);
                setIsPositive(true);
                setShowFeedbackModal(true);
              }
            }}
          >
            <ThumbsUp
              size={14}
              className={`sm:w-4 sm:h-4 ${
                isLiked ? "text-white" : "text-gray-500"
              }`}
              style={
                isLiked
                  ? {
                      color: `rgba(${primaryColor.replace(
                        /rgb\(|\)/g,
                        ""
                      )}, 1)`,
                    }
                  : {}
              }
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            className={`flex items-center justify-center p-1 sm:p-1.5 rounded-lg transition ${
              isDisliked ? "bg-red-100 cursor-not-allowed" : "hover:bg-gray-100"
            }`}
            title="Thumbs down"
            disabled={isDisliked}
            aria-label={
              isDisliked ? "You disliked this message" : "Dislike this message"
            }
            aria-pressed={isDisliked}
            onClick={() => {
              if (!isDisliked) {
                handleMessageFeedback(chat_id, id, false);
                setIsPositive(false);
                setShowFeedbackModal(true);
              }
            }}
          >
            <ThumbsDown
              size={14}
              className={`sm:w-4 sm:h-4 ${
                isDisliked ? "text-red-600" : "text-gray-500"
              }`}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            className="flex items-center justify-center hover:bg-gray-100 p-1 sm:p-1.5 rounded-lg transition"
            onClick={() => navigator.clipboard.writeText(text)}
            title="Copy to clipboard"
            aria-label="Copy message to clipboard"
          >
            <Clipboard
              size={14}
              className="sm:w-4 sm:h-4 text-gray-500"
              aria-hidden="true"
            />
          </button>
          {isSupported && (
            <button
              type="button"
              className={`flex items-center justify-center p-1 sm:p-1.5 rounded-lg transition ${
                isSpeaking && !isPaused
                  ? "bg-blue-100 hover:bg-blue-200"
                  : isPaused
                  ? "bg-orange-100 hover:bg-orange-200"
                  : "hover:bg-gray-100"
              }`}
              onClick={() => toggle(text)}
              title={
                isSpeaking && !isPaused
                  ? "Pause reading"
                  : isPaused
                  ? "Resume reading"
                  : "Read aloud"
              }
              aria-label={
                isSpeaking && !isPaused
                  ? "Pause reading message"
                  : isPaused
                  ? "Resume reading message"
                  : "Read message aloud in Dutch"
              }
              aria-pressed={isSpeaking}
            >
              {isSpeaking && !isPaused ? (
                <Pause
                  size={14}
                  className="sm:w-4 sm:h-4 text-blue-600"
                  aria-hidden="true"
                />
              ) : isPaused ? (
                <Play
                  size={14}
                  className="sm:w-4 sm:h-4 text-orange-600"
                  aria-hidden="true"
                />
              ) : (
                <Volume2
                  size={14}
                  className="sm:w-4 sm:h-4 text-gray-500"
                  aria-hidden="true"
                />
              )}
            </button>
          )}
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <MessageFeedbackModal
          isPositive={isPositive}
          chat_id={chat_id}
          messageId={id}
          onClose={() => setShowFeedbackModal(false)}
        />
      )}
    </div>
  );
}
