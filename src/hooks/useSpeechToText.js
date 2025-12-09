import { useState, useCallback } from "react";

/**
 * Custom hook for speech-to-text functionality using Web Speech API
 * @param {Object} options - Configuration options
 * @param {string} options.lang - Language code (default: "nl-NL")
 * @param {boolean} options.interimResults - Whether to return interim results (default: false)
 * @param {Function} options.onTranscript - Callback function when transcript is received
 * @returns {Object} - { isListening, startListening, stopListening, error }
 */
export default function useSpeechToText(options = {}) {
  const {
    lang = "nl-NL",
    interimResults = false,
    onTranscript = null,
  } = options;

  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState(null);

  const startListening = useCallback(() => {
    // Check browser support
    if (
      !("webkitSpeechRecognition" in window) &&
      !("SpeechRecognition" in window)
    ) {
      const errorMessage =
        "Speech recognition is not supported in your browser. Please try Chrome or Edge.";
      setError(errorMessage);
      alert(errorMessage);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    // Configure recognition
    recognition.lang = lang;
    recognition.interimResults = interimResults;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    // Event handlers
    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (onTranscript) {
        onTranscript(transcript);
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);

      let errorMessage = "";
      switch (event.error) {
        case "no-speech":
          errorMessage = "No speech detected. Please try again.";
          break;
        case "not-allowed":
          errorMessage =
            "Microphone access denied. Please allow microphone access.";
          break;
        case "network":
          errorMessage =
            "Network error occurred. Please check your connection.";
          break;
        case "aborted":
          errorMessage = "Speech recognition was aborted.";
          break;
        default:
          errorMessage = `Speech recognition error: ${event.error}`;
      }

      setError(errorMessage);
      if (event.error !== "aborted") {
        alert(errorMessage);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    // Start recognition
    try {
      recognition.start();
    } catch (err) {
      console.error("Failed to start recognition:", err);
      setIsListening(false);
      setError(err.message);
    }

    return recognition;
  }, [lang, interimResults, onTranscript]);

  const stopListening = useCallback(() => {
    setIsListening(false);
  }, []);

  return {
    isListening,
    startListening,
    stopListening,
    error,
  };
}
