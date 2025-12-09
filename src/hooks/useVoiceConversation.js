// useVoiceConversation.js
import { useChat, useChatContext } from "@/context";
import { useState, useRef, useEffect } from "react";

/**
 * useVoiceConversation
 *
 * Behavior:
 * - startConversation() to fully enable conversation mode
 * - pauseListening() to temporarily stop recognition but keep "mode" active
 * - resumeListening() to resume recognition after pause
 * - stopConversation() to fully disable conversation mode (cleanup)
 *
 * - Debounces final transcripts (debounceTime ms) and calls onSendMessage(text)
 * - Exposes notifyResponseReceived() for external code to clear "thinking" state
 *
 * NOTE: This version uses refs to avoid stale-closure issues and doesn't use useCallback.
 */
export default function useVoiceConversation(options = {}) {
  const {
    lang = "nl-NL",
    debounceTime = 1000,
    onSendMessage,
    onError,
  } = options;

  const [isActive, setIsActive] = useState(false); // conversation mode enabled
  const [isListening, setIsListening] = useState(false); // speech recognition running
  const [isThinking, setIsThinking] = useState(false); // waiting for bot response
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState(null);

  const { sendMessage: sendMessageFromChat } = useChat();
  const { chatId, sendMessage: sendMessageFromChatContext } = useChatContext();
  // Maintain the latest sendMessage function in a ref to avoid stale closures
  const sendMessageRef = useRef(
    sendMessageFromChatContext || sendMessageFromChat
  );
  useEffect(() => {
    sendMessageRef.current = sendMessageFromChatContext || sendMessageFromChat;
  }, [sendMessageFromChatContext, sendMessageFromChat]);

  // Track latest chatId in a ref for race-free checks
  const chatIdRef = useRef(chatId);
  useEffect(() => {
    chatIdRef.current = chatId;
  }, [chatId]);

  // Track whether the last send was starting a new chat
  const lastSendWasNewChatRef = useRef(false);

  // refs to hold mutable state to avoid stale closures
  const recognitionRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const isProcessingRef = useRef(false); // true while sending
  const waitingForResponseRef = useRef(false); // true after sending until we receive bot response
  const isActiveRef = useRef(false);
  const pausedRef = useRef(false); // true when paused (for TTS), but mode remains active
  const isListeningRef = useRef(false);

  // keep refs in sync with state
  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);
  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  // Helper to create a new SpeechRecognition instance (or null)
  function createRecognition() {
    if (typeof window === "undefined") return null;
    if (
      !("webkitSpeechRecognition" in window) &&
      !("SpeechRecognition" in window)
    ) {
      return null;
    }
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new SpeechRecognition();
    r.lang = lang;
    r.interimResults = true;
    r.continuous = true;
    r.maxAlternatives = 1;
    return r;
  }

  // Internal: schedule processing of a final transcript after debounceTime
  function scheduleProcess(text) {
    if (!text || !text.trim()) return;
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      processFinalTranscript(text);
    }, debounceTime);
  }

  // Internal: process final transcript -> pause listening, set thinking, call sendMessage
  async function processFinalTranscript(text) {
    if (!text || !text.trim()) return;
    if (isProcessingRef.current) return;

    isProcessingRef.current = true;

    // Pause listening (do NOT deactivate the whole conversation mode)
    pauseListening();

    setIsThinking(true);
    waitingForResponseRef.current = true;

    try {
      if (sendMessageRef.current) {
        // If we're in a brand-new chat (chatId null), mark it so we can
        // avoid immediately sending the next transcript before chatId is set.
        lastSendWasNewChatRef.current = chatIdRef.current == null;

        await sendMessageRef.current(text.trim());

        // After sending a new-chat message, wait briefly for chatId to be set by the response
        // before allowing subsequent sends to proceed. This reduces the chance of a second
        // new chat being created due to a null chatId in the immediate next transcript.
        if (lastSendWasNewChatRef.current) {
          const maxWaitMs = 800;
          const start = Date.now();
          while (chatIdRef.current == null && Date.now() - start < maxWaitMs) {
            await new Promise((r) => setTimeout(r, 50));
          }
          lastSendWasNewChatRef.current = false;
        }
      }
    } catch (err) {
      const msg = err?.message || String(err);
      setError(msg);
      if (onError) onError && onError(msg);
      // On error, we still wait for notifyResponseReceived or external logic to resume
    } finally {
      isProcessingRef.current = false;
      // keep isThinking true until notifyResponseReceived() is called by the outer system
    }
  }

  // Public: start conversation mode (creates recognition and starts it)
  function startConversation() {
    // if already active, do nothing
    if (isActiveRef.current) return;

    const recognition = createRecognition();
    if (!recognition) {
      const msg = "Speech recognition not supported in this browser.";
      setError(msg);
      if (onError) onError && onError(msg);
      return;
    }

    // Clean previous instance if somehow present
    try {
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      }
    } catch (e) {
      // ignore
    }

    recognitionRef.current = recognition;

    recognition.onstart = function () {
      setIsListening(true);
      setIsActive(true);
      setError(null);
    };

    recognition.onresult = function (event) {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += piece + " ";
        } else {
          interim += piece;
        }
      }

      const combined = (final + interim).trim();
      setTranscript(combined);

      if (final.trim()) {
        scheduleProcess(final.trim());
      }
    };

    recognition.onerror = function (event) {
      let msg = "";
      if (event && event.error) {
        if (
          event.error === "not-allowed" ||
          event.error === "permission-denied"
        ) {
          msg = "Microphone access denied.";
          // permission denied -> fully stop mode
          stopConversation();
        } else if (event.error === "no-speech") {
          // ignore
        } else {
          msg = `Speech recognition error: ${event.error}`;
        }
      }
      if (msg) {
        setError(msg);
        if (onError) onError(msg);
      }
    };

    recognition.onend = function () {
      setIsListening(false);

      // If mode is active and not paused and not waiting for response, try to restart
      // Add a safe delay to allow browser to settle
      setTimeout(() => {
        if (
          isActiveRef.current &&
          !pausedRef.current &&
          !isProcessingRef.current &&
          !waitingForResponseRef.current
        ) {
          try {
            if (recognitionRef.current) {
              recognitionRef.current.start();
              setIsListening(true);
            }
          } catch (e) {
            // ignore restart errors
          }
        }
      }, 450); // ~450ms gives browsers time to settle
    };

    // mark active flags and start
    setIsActive(true);
    isActiveRef.current = true;
    pausedRef.current = false;

    try {
      recognition.start();
    } catch (err) {
      const msg = err?.message || String(err);
      setError(msg);
      if (onError) onError(msg);
    }
  }

  // Public: fully stop conversation and cleanup
  function stopConversation() {
    setIsActive(false);
    isActiveRef.current = false;
    setIsListening(false);
    isListeningRef.current = false;
    setIsThinking(false);
    pausedRef.current = false;
    waitingForResponseRef.current = false;
    setTranscript("");

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
      recognitionRef.current = null;
    }

    isProcessingRef.current = false;
  }

  // Public: pause listening but keep isActive true (used before TTS)
  function pauseListening() {
    // if not active, nothing to pause
    if (!isActiveRef.current) return;
    // if already paused, do nothing
    if (pausedRef.current) return;

    pausedRef.current = true;

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    if (recognitionRef.current && isListeningRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }

    setIsListening(false);
    isListeningRef.current = false;
  }

  // Public: resume listening after pause (if mode still active)
  function resumeListening() {
    console.log(
      "[Hook] resumeListening called - isActive:",
      isActiveRef.current,
      "paused:",
      pausedRef.current,
      "processing:",
      isProcessingRef.current,
      "waiting:",
      waitingForResponseRef.current
    );
    if (!isActiveRef.current) {
      console.log("[Hook] Not resuming - mode not active");
      return;
    }
    if (!pausedRef.current) {
      console.log("[Hook] Not resuming - not paused");
      return;
    }

    pausedRef.current = false;
    console.log("[Hook] Attempting to resume listening...");

    // If recognitionRef exists, try to restart it; otherwise create a fresh one
    if (!recognitionRef.current) {
      const recognition = createRecognition();
      if (!recognition) {
        const msg = "Speech recognition not supported in this browser.";
        setError(msg);
        if (onError) onError(msg);
        return;
      }
      recognitionRef.current = recognition;

      // reattach minimal handlers (onresult/onend/onerror) - reuse same logic as startConversation
      recognitionRef.current.onstart = function () {
        setIsListening(true);
      };
      recognitionRef.current.onresult = function (event) {
        let interim = "";
        let final = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += piece + " ";
          } else {
            interim += piece;
          }
        }

        const combined = (final + interim).trim();
        setTranscript(combined);

        if (final.trim()) {
          scheduleProcess(final.trim());
        }
      };
      recognitionRef.current.onerror = function (event) {
        let msg = "";
        if (event && event.error) {
          if (
            event.error === "not-allowed" ||
            event.error === "permission-denied"
          ) {
            msg = "Microphone access denied.";
            stopConversation();
          } else if (event.error === "no-speech") {
            // ignore
          } else {
            msg = `Speech recognition error: ${event.error}`;
          }
        }
        if (msg) {
          setError(msg);
          if (onError) onError(msg);
        }
      };
      recognitionRef.current.onend = function () {
        setIsListening(false);
        setTimeout(() => {
          if (
            isActiveRef.current &&
            !pausedRef.current &&
            !isProcessingRef.current &&
            !waitingForResponseRef.current
          ) {
            try {
              if (recognitionRef.current) recognitionRef.current.start();
              setIsListening(true);
            } catch (e) {}
          }
        }, 450);
      };
    }

    // Try to start recognition
    try {
      console.log("[Hook] Starting recognition...");
      recognitionRef.current.start();
      setIsListening(true);
      console.log("[Hook] Recognition started successfully");
    } catch (err) {
      // start can throw if permissions are missing / or if not allowed
      const msg = err?.message || String(err);
      console.error("[Hook] Failed to start recognition:", msg);
      setError(msg);
      if (onError) onError(msg);
    }
  }

  // Toggle: start if inactive; stop if active
  function toggleConversation() {
    if (isActiveRef.current) {
      stopConversation();
    } else {
      startConversation();
    }
  }

  // When bot response is received, outer code should call notifyResponseReceived()
  function notifyResponseReceived() {
    waitingForResponseRef.current = false;
    setIsThinking(false);
    // do NOT auto-resume here — the consumer (VoiceConversationButton) controls pause/resume for strict turn-taking
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onresult = null;
          recognitionRef.current.onend = null;
          recognitionRef.current.onerror = null;
          recognitionRef.current.stop();
        } catch (e) {}
        recognitionRef.current = null;
      }
    };
  }, []);

  return {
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
  };
}
