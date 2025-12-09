import React, { useState, useEffect, useRef } from "react";
import { useChatContext, useTheme } from "../../context/AppContext";

export default function MessageFeedbackModal({
  isPositive,
  chat_id,
  messageId,
  onClose,
  chatFeedaback = false,
}) {
  const { addMessageComment, addChatComment } = useChatContext();
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const { primaryColor, secondaryColor } = useTheme();
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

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

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  // Focus trap within modal
  useEffect(() => {
    const modal = modalRef.current;
    if (!modal) return;

    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTab = (e) => {
      if (e.key !== "Tab") return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    // Focus first element (textarea) when modal opens
    if (firstElement) {
      firstElement.focus();
    }

    modal.addEventListener("keydown", handleTab);
    return () => modal.removeEventListener("keydown", handleTab);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim() === "") return;
    setLoading(true);

    if (chatFeedaback) {
      await addChatComment(comment);
    } else {
      await addMessageComment(chat_id, messageId, comment);
    }

    setLoading(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      onClick={(e) => {
        // Close modal when clicking backdrop
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={modalRef}
        className="bg-white shadow-lg w-full max-w-[90%] sm:max-w-md p-4 sm:p-6 relative"
        style={{
          borderRadius: "1.5rem",
        }}
      >
        <h2
          id="feedback-modal-title"
          className="text-base sm:text-lg font-semibold mb-3 sm:mb-4"
        >
          {isPositive ? "Deel je feedback" : "Help ons verbeteren"}
        </h2>
        <form onSubmit={handleSubmit}>
          <textarea
            className="w-full border p-2 sm:p-3 mb-3 sm:mb-4 resize-none border-none min-h-[60px] sm:min-h-[80px] text-sm sm:text-base text-gray-800 focus:outline-none focus:shadow-none"
            placeholder={
              isPositive ? "Deel je feedback..." : "Help ons verbeteren..."
            }
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            autoFocus
            aria-label={
              isPositive
                ? "Share your positive feedback"
                : "Share your improvement suggestions"
            }
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="px-3 sm:px-4 py-1 pb-2 text-sm sm:text-base rounded-full bg-gray-200 hover:bg-gray-300 text-gray-700"
              onClick={onClose}
              disabled={loading}
              aria-label="Cancel feedback"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 sm:px-4 py-1 pb-2 text-sm sm:text-base rounded-full text-white hover:[background-color:var(--hover-color)] flex items-center justify-center"
              style={{
                backgroundColor: primaryColor,
                "--hover-color": darkenColor(primaryColor),
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
              disabled={loading}
              aria-label="Submit feedback"
            >
              {loading && (
                <svg
                  className="animate-spin mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  ></path>
                </svg>
              )}
              Submit
            </button>
          </div>
        </form>
        <button
          ref={closeButtonRef}
          type="button"
          className="absolute top-2 sm:top-3 right-4 sm:right-6 rounded-full text-gray-400 hover:text-gray-600 text-2xl sm:text-[25px]"
          onClick={onClose}
          aria-label="Close modal"
          disabled={loading}
        >
          ×
        </button>
      </div>
    </div>
  );
}
