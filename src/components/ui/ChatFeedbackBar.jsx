import React from "react";
import { useChatContext } from "@/context";
import { ThumbsUp, ThumbsDown, X } from "lucide-react";
import MessageFeedbackModal from "./MessageFeedbackModal";

export default function ChatFeedbackBar({
  onClose,
  setShowFeedbackModal,
  setIsPositive,
}) {
  const { handleChatFeedback } = useChatContext();
  return (
    <div
      className="w-full flex items-center justify-center bg-gray-100 rounded-full px-3 sm:px-6 py-2 sm:py-3 shadow-sm border border-gray-200"
      role="region"
      aria-label="Chat feedback"
    >
      <span className="font-medium text-sm sm:text-base text-gray-700 mr-2 sm:mr-4">
        Hoe was je chat?
      </span>
      <button
        type="button"
        className="mx-1 sm:mx-2 hover:bg-gray-200 p-1.5 sm:p-2 rounded-lg transition"
        aria-label="Rate chat positively"
        onClick={() => {
          handleChatFeedback(true);
          setShowFeedbackModal(true);
          setIsPositive(true);
        }}
      >
        <ThumbsUp
          className="text-gray-600 w-4 h-4 sm:w-5 sm:h-5"
          aria-hidden="true"
        />
      </button>
      <button
        type="button"
        className="mx-1 sm:mx-2 hover:bg-gray-200 p-1.5 sm:p-2 rounded-lg transition"
        aria-label="Rate chat negatively"
        onClick={() => {
          handleChatFeedback(false);
          setShowFeedbackModal(true);
          setIsPositive(false);
        }}
      >
        <ThumbsDown
          className="text-gray-600 w-4 h-4 sm:w-5 sm:h-5"
          aria-hidden="true"
        />
      </button>
      <button
        type="button"
        className="ml-auto hover:bg-gray-200 p-1.5 sm:p-2 rounded-lg transition"
        aria-label="Close feedback prompt"
        onClick={onClose}
      >
        <X
          className="text-gray-500 w-5 h-5 sm:w-[22px] sm:h-[22px]"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
