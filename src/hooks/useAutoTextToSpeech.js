// useAutoTextToSpeech.js
import { useRef, useEffect } from "react";

/**
 * useAutoTextToSpeech
 *
 * - provides speak(text) -> Promise that resolves when speaking ends
 * - provides stop() to cancel speaking
 * - selects a Dutch voice if available
 */
export default function useAutoTextToSpeech(options = {}) {
  const { lang = "nl-NL", rate = 1.15 } = options;
  const utteranceRef = useRef(null);

  // ensure voices loaded callback guard
  useEffect(() => {
    function ensure() {
      // noop - voices are loaded when getVoices returns something in many browsers
      // we keep onvoiceschanged hook in case of async loading
    }
    if (window && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = ensure;
    }
    return () => {
      try {
        if (window && window.speechSynthesis)
          window.speechSynthesis.onvoiceschanged = null;
      } catch (e) {}
    };
  }, []);

  function pickDutchVoice() {
    if (!window || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const exact = voices.find(
      (v) => v.lang && v.lang.toLowerCase() === "nl-nl"
    );
    if (exact) return exact;
    const any = voices.find(
      (v) => v.lang && v.lang.toLowerCase().startsWith("nl")
    );
    if (any) return any;
    return null;
  }

  function cleanText(text) {
    if (!text) return "";
    return (
      String(text)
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
  }

  function speak(text) {
    return new Promise((resolve, reject) => {
      if (!window || !window.speechSynthesis) {
        reject(new Error("SpeechSynthesis not supported"));
        return;
      }
      if (!text || !text.trim()) {
        resolve();
        return;
      }

      try {
        window.speechSynthesis.cancel();
      } catch (e) {}

      const cleaned = cleanText(text);
      const u = new SpeechSynthesisUtterance(cleaned);
      utteranceRef.current = u;

      u.lang = lang;
      u.rate = rate;
      u.pitch = 1;
      u.volume = 1;

      const v = pickDutchVoice();
      if (v) {
        u.voice = v;
      }

      u.onend = () => {
        utteranceRef.current = null;
        resolve();
      };

      u.onerror = (ev) => {
        utteranceRef.current = null;
        reject(new Error(ev?.error || "SpeechSynthesis error"));
      };

      try {
        window.speechSynthesis.speak(u);
      } catch (e) {
        utteranceRef.current = null;
        reject(e);
      }
    });
  }

  function stop() {
    try {
      if (window && window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
    utteranceRef.current = null;
  }

  return { speak, stop };
}
