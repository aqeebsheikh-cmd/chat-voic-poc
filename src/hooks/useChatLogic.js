import { useState, useEffect, useRef } from "react";
import axios from "axios";

export default function useChatLogic() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hoi, ik ben de teamleider voor Team Meteor. Wij kunnen je helpen met customer experience en digital marketing. Bijvoorbeeld door inzichten en rapporten te maken uit data, teksten te schrijven voor mails, nieuwsbrieven of social posts, en UX analyses uit te voeren. \nWaar kunnen we je vandaag mee helpen?",
    },
  ]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const timeoutRef = useRef(null);
  const [chatId, setChatId] = useState(null);

  const sendMessage = async (text) => {
    setHasStarted(true);
    setMessages((prev) => [...prev, { sender: "user", text }]);
    setIsBotTyping(true);

    const payload = {
      sender: "user",
      content: text,
      tenantId: "5794643f-ef4d-421b-9d55-0b2461c5c894",
      teamId: "e6c6d363-ab22-42b7-9497-62b338edd491",
      chat_id: chatId,
      comingAsNewChat: chatId === null,
    };

    try {
      const { data } = await axios.post(
        "http://localhost:5001/proxy-chat",
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (data.chatId) {
        setChatId(data.chatId);
      }
      const allMessages = data.chatMessagees || data.chatMessages || [];
      if (Array.isArray(allMessages)) {
        const newMessages = allMessages.map((msg) => ({
          sender: msg.sender_type === "AI" ? "bot" : "user",
          text: msg.content,
        }));
        setMessages(newMessages);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Error: Unable to get response." },
      ]);
    } finally {
      setIsBotTyping(false);
    }
  };

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  return {
    messages,
    isBotTyping,
    hasStarted,
    sendMessage,
  };
}
