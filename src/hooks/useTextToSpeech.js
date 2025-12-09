import { useState, useEffect, useRef, useCallback } from "react";

// Storage key for voice preference
const VOICE_PREFERENCE_KEY = "tts_dutch_voice_preference";

/**
 * Custom hook for text-to-speech functionality using Web Speech API
 * Optimized for Dutch (nl-NL) language
 * @returns {Object} Text-to-speech controls and state
 */
export default function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [dutchVoices, setDutchVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [speechRate, setSpeechRate] = useState(1.15); // Optimized for Dutch
  const utteranceRef = useRef(null);

  /**
   * Get available Dutch voices
   */
  const loadDutchVoices = useCallback(() => {
    if (!window.speechSynthesis) return;

    const voices = window.speechSynthesis.getVoices();

    // Filter Dutch voices (nl-NL and nl-BE)
    const dutch = voices.filter(
      (voice) => voice.lang.startsWith("nl-") || voice.lang === "nl"
    );

    // Sort by preference: nl-NL first, then nl-BE, prioritize local voices
    dutch.sort((a, b) => {
      if (a.lang === "nl-NL" && b.lang !== "nl-NL") return -1;
      if (a.lang !== "nl-NL" && b.lang === "nl-NL") return 1;
      if (a.localService && !b.localService) return -1;
      if (!a.localService && b.localService) return 1;
      return 0;
    });

    setDutchVoices(dutch);

    // Load saved voice preference or use first Dutch voice
    if (dutch.length > 0) {
      const savedVoiceName = localStorage.getItem(VOICE_PREFERENCE_KEY);
      const savedVoice = dutch.find((v) => v.name === savedVoiceName);
      setSelectedVoice(savedVoice || dutch[0]);
    }
  }, []);

  // Check if browser supports Speech Synthesis API
  useEffect(() => {
    const supported = "speechSynthesis" in window;
    setIsSupported(supported);

    if (supported) {
      // Load voices immediately
      loadDutchVoices();

      // Chrome loads voices asynchronously
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadDutchVoices;
      }
    }
  }, [loadDutchVoices]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  /**
   * Stop and cancel current speech
   */
  const stop = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
      utteranceRef.current = null;
    }
  }, []);

  /**
   * Clean text for better Dutch pronunciation
   * @param {string} text - Raw text
   * @returns {string} Cleaned text
   */
  const cleanTextForDutch = (text) => {
    return (
      text
        // Remove markdown symbols
        .replace(/[#*`_~\[\]]/g, "")
        // Remove HTML tags
        .replace(/<[^>]*>/g, "")
        // Handle Dutch abbreviations with proper pauses
        .replace(/bijv\./g, "bijvoorbeeld")
        .replace(/\bnl\./g, "Nederland")
        .replace(/\bNl\./g, "Nederland")
        .replace(/\bdhr\./g, "de heer")
        .replace(/\bmevr\./g, "mevrouw")
        .replace(/\bdr\./g, "doctor")
        .replace(/\bprof\./g, "professor")
        .replace(/e\.d\./g, "en dergelijke")
        .replace(/etc\./g, "etcetera")
        .replace(/\bv\.a\./g, "vanaf")
        .replace(/\bt\.a\.v\./g, "ter attentie van")
        .replace(/\bs\.v\.p\./g, "s'il vous plaît")
        // Replace multiple newlines with periods for pauses
        .replace(/\n{2,}/g, ". ")
        .replace(/\n/g, ", ")
        // Clean up multiple spaces
        .replace(/\s+/g, " ")
        .trim()
    );
  };

  /**
   * Start speaking the provided text in Dutch
   * @param {string} text - Text to be spoken
   */
  const speak = useCallback(
    (text) => {
      if (!isSupported || !text) return;

      // Stop any ongoing speech
      stop();

      // Clean text for Dutch pronunciation
      const cleanText = cleanTextForDutch(text);

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utteranceRef.current = utterance;

      // Set Dutch voice
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
      } else {
        // Fallback to nl-NL
        utterance.lang = "nl-NL";
      }

      // Configure speech settings optimized for Dutch
      utterance.rate = speechRate; // Slightly faster for Dutch
      utterance.pitch = 1.0; // Normal pitch
      utterance.volume = 1.0; // Full volume

      // Event handlers
      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        utteranceRef.current = null;
      };

      utterance.onerror = (event) => {
        console.error("Speech synthesis error:", event);
        setIsSpeaking(false);
        setIsPaused(false);
        utteranceRef.current = null;
      };

      utterance.onpause = () => {
        setIsPaused(true);
      };

      utterance.onresume = () => {
        setIsPaused(false);
      };

      // Start speaking
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, selectedVoice, speechRate, stop]
  );

  /**
   * Pause current speech
   */
  const pause = useCallback(() => {
    if (window.speechSynthesis && isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [isSpeaking, isPaused]);

  /**
   * Resume paused speech
   */
  const resume = useCallback(() => {
    if (window.speechSynthesis && isSpeaking && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, [isSpeaking, isPaused]);

  /**
   * Toggle between speak, pause, and resume
   * @param {string} text - Text to be spoken (required if not currently speaking)
   */
  const toggle = useCallback(
    (text) => {
      if (!isSpeaking) {
        speak(text);
      } else if (isPaused) {
        resume();
      } else {
        pause();
      }
    },
    [isSpeaking, isPaused, speak, pause, resume]
  );

  /**
   * Change the selected Dutch voice
   * @param {SpeechSynthesisVoice} voice - Voice to use
   */
  const changeVoice = useCallback((voice) => {
    setSelectedVoice(voice);
    // Save preference
    if (voice) {
      localStorage.setItem(VOICE_PREFERENCE_KEY, voice.name);
    }
  }, []);

  /**
   * Change speech rate
   * @param {number} rate - Speech rate (0.5 to 2.0)
   */
  const changeRate = useCallback((rate) => {
    setSpeechRate(Math.max(0.5, Math.min(2.0, rate)));
  }, []);

  return {
    isSpeaking,
    isPaused,
    isSupported,
    dutchVoices,
    selectedVoice,
    speechRate,
    speak,
    pause,
    resume,
    stop,
    toggle,
    changeVoice,
    changeRate,
  };
}
