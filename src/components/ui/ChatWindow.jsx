import MessageBubble from "./MessageBubble";
import { useEffect, useRef, useState } from "react";
import { useChatHistory } from "../../context/AppContext";

export default function ChatWindow({ messages, isBotTyping }) {
  const bottomRef = useRef(null);
  const { isChatLoading } = useChatHistory();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isBotTyping]);

  // Show loading state when loading a chat
  if (isChatLoading) {
    return (
      <div
        className="flex flex-col items-center justify-end h-[350px]"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div className="flex items-center gap-2">
          <span
            className="w-3 h-3 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: "0ms" }}
            aria-hidden="true"
          ></span>
          <span
            className="w-3 h-3 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: "150ms" }}
            aria-hidden="true"
          ></span>
          <span
            className="w-3 h-3 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: "300ms" }}
            aria-hidden="true"
          ></span>
        </div>
        <p className="text-sm text-gray-500 mt-4">Loading chat...</p>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-1.5 sm:gap-2 px-2 sm:px-4 py-4 sm:py-6"
      role="log"
      aria-label="Chat conversation"
      aria-live="polite"
      aria-atomic="false"
    >
      {messages.map((msg, idx) => (
        <MessageBubble
          key={idx}
          sender={msg.sender}
          text={msg.text}
          isFirstMessage={idx === 0}
          chat_id={msg.chat_id}
          id={msg.id}
          isLiked={msg.isLiked}
          isDisliked={msg.isDisliked}
        />
      ))}
      {isBotTyping && (
        <MessageBubble
          isBotTyping={isBotTyping}
          sender="bot"
          text={
            <span
              className="flex items-center gap-1 h-6"
              role="status"
              aria-label="Bot is typing"
            >
              <span
                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                style={{ animationDelay: "0ms" }}
                aria-hidden="true"
              ></span>
              <span
                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                style={{ animationDelay: "150ms" }}
                aria-hidden="true"
              ></span>
              <span
                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                style={{ animationDelay: "300ms" }}
                aria-hidden="true"
              ></span>
            </span>
          }
        />
      )}
      <div ref={bottomRef} />
    </div>
  );
}
