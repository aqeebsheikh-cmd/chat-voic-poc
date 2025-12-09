/**
 * AppContext - Centralized application state and configuration
 *
 * This context manages:
 * - Theme configuration (colors, branding)
 * - User and team information
 * - Chat state and logic
 * - API configuration
 *
 * All components can access this context through the provided hooks.
 */

import { createContext, useContext, useState, useRef, useEffect } from "react";
import axios from "axios";
import { updateStateFromApiResponse } from "@/lib/utils";

const AppContext = createContext();

export function AppProvider({ children }) {
  const defaultConfig = {
    // Theme Colors
    primaryColor: "", // pink-500
    secondaryColor: "#6b7280", // gray-500
    dashboardHeaderColor: "rgb(255 255 255)",

    // Branding
    logoUrl: null, // Can be image URL or null to show text logo
    appName: "perplex:",

    // Sample Prompts
    samplePrompts: ["Tell me a joke", "What's the weather?", "How are you?"],

    // User Info (can be dynamic from auth)
    user: {
      name: "Danny Berendsen",
      email: "danny.berendsen@perplex.nl",
      avatar: null, // URL or null for generated avatar
    },

    // Team Info
    team: {
      name: "Team Meteor",
      icon: "users", // icon identifier
    },

    // API Configuration
    // apiUrl: "http://localhost:5001/proxy-chat",
    // Elaad
    // tenantId: "59e081ab-dda8-4e11-b68b-4a165dbbe1f9",
    // teamId: "275a5416-35ee-4238-a18f-ccb1a94567e1",
    // apiUrl:
    apiUrl: "https://proxy-function.vercel.app/api/proxy-chat",
    // Naravana
    // tenantId: "5daaae10-d871-4e51-a925-6a826c54b17b",
    // teamId: "adcf623d-58d4-4f0f-88dc-8fd0f98c284c",

    // Perplex
    tenantId: "8918db93-ae09-4f2a-bac8-57b220384871",
    teamId: "4d83df35-c3cb-4cce-913f-3242e2ed4418",

    // Initial Bot Message (fallback)
    initialMessage:
      "Welkom! Ik ben de teamleider van ons recruitmentteam en ik sta klaar om je te helpen bij al jouw vragen. Of je nu meer wilt weten over onze sollicitatieprocedure, een functie verder wilt verkennen, of simpelweg even wilt sparren over jouw mogelijkheden, ik denk graag met je mee.",
  };

  // Dynamic Configuration State
  const [tenantId, setTenantId] = useState(null);
  const [teamId, setTeamId] = useState(null);

  // Chat State
  const [initialMessage, setInitialMessage] = useState(
    defaultConfig.initialMessage
  );
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: defaultConfig.initialMessage,
    },
  ]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [teamPrompts, setTeamPrompts] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [tenantBranding, setTenantBranding] = useState(null);
  const timeoutRef = useRef(null);

  // Extract tenantId and teamId from URL on mount and when URL changes
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlTenantId = params.get("tenantId");
    const urlTeamId = params.get("teamId");

    // Set from URL or keep null (will show error if required)
    setTenantId(urlTenantId || defaultConfig.tenantId);
    setTeamId(urlTeamId || defaultConfig.teamId);
  }, []);

  // Fetch Chat History Function
  const fetchChatHistory = async () => {
    // Don't fetch if tenantId or teamId not available yet
    if (!tenantId || !teamId) {
      setIsLoadingHistory(false);
      setIsInitialLoad(false);
      return;
    }

    setIsLoadingHistory(true);

    const payload = {
      sender: "user",
      content: "",
      tenantId: tenantId,
      teamId: teamId,
      chat_id: null,
      comingAsNewChat: true,
      workflowCase: 1,
    };

    try {
      const { data } = await axios.post(defaultConfig.apiUrl, payload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      updateStateFromApiResponse(data, {
        setChatHistory,
        setTeamPrompts,
        setTenantBranding,
        setTeamMembers,
      });

      // Update initial message if provided in response
      if (data.chatStarterMessage) {
        setInitialMessage(data.chatStarterMessage);
        setMessages([
          {
            sender: "bot",
            text: data.chatStarterMessage,
          },
        ]);
      }
    } catch (error) {
      console.error("Failed to fetch chat history:", error);
      setChatHistory([]);
    } finally {
      setIsLoadingHistory(false);
      setIsInitialLoad(false);
    }
  };

  // Load chat history on mount
  useEffect(() => {
    // Only fetch when tenantId and teamId are available
    if (tenantId && teamId) {
      fetchChatHistory();
    }
  }, [tenantId, teamId]);

  // Send Message Function
  const sendMessage = async (text) => {
    setHasStarted(true);
    setMessages((prev) => [...prev, { sender: "user", text }]);
    setIsBotTyping(true);

    console.log("sendMessage chatId:", chatId);

    const payload = {
      sender: "user",
      content: text,
      tenantId: tenantId,
      teamId: teamId,
      chat_id: chatId,
      comingAsNewChat: chatId === null,
      workflowCase: chatId ? 4 : 3,
    };

    try {
      const { data } = await axios.post(defaultConfig.apiUrl, payload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (data.chatId) {
        setChatId(data.chatId);
      }

      updateStateFromApiResponse(data, {
        setChatHistory,
        setTeamPrompts,
        setTenantBranding,
        setMessages,
        setShowFeedback,
      });
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Error: Unable to get response." },
      ]);
    } finally {
      setIsBotTyping(false);
    }
  };

  // Cleanup
  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  // Load specific chat by ID
  const loadChatById = async (chatIdToLoad) => {
    setIsChatLoading(true);
    setChatId(chatIdToLoad);

    const payload = {
      sender: "user",
      content: "",
      tenantId: tenantId,
      teamId: teamId,
      chat_id: chatIdToLoad,
      comingAsNewChat: false,
      workflowCase: 2,
    };

    try {
      const { data } = await axios.post(defaultConfig.apiUrl, payload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      setChatId(chatIdToLoad);
      setHasStarted(true);

      updateStateFromApiResponse(data, {
        setChatHistory,
        setTeamPrompts,
        setTenantBranding,
        setMessages,
        setShowFeedback,
      });
    } catch (error) {
      console.error("Failed to load chat:", error);
      setMessages([
        {
          sender: "bot",
          text: "Error: Unable to load chat.",
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleMessageFeedback = async (chat_id, messageId, type) => {
    const workflowCase = type ? 5 : 6;
    const payload = {
      teamId: teamId,
      chat_id,
      messageId,
      workflowCase,
    };
    try {
      const { data } = await axios.post(defaultConfig.apiUrl, payload, {
        headers: { "Content-Type": "application/json" },
      });

      updateStateFromApiResponse(data, {
        setChatHistory,
        setMessages,
        setShowFeedback,
      });
      return data;
    } catch (error) {
      console.error(`Failed to ${type} message:`, error);
      throw error;
    }
  };

  const handleChatFeedback = async (type) => {
    const workflowCase = type ? 8 : 9;
    const payload = {
      teamId: teamId,
      chat_id: chatId,
      workflowCase,
    };
    try {
      const { data } = await axios.post(defaultConfig.apiUrl, payload, {
        headers: { "Content-Type": "application/json" },
      });

      updateStateFromApiResponse(data, {
        setChatHistory,
        setMessages,
        setShowFeedback,
      });
      return data;
    } catch (error) {
      console.error(`Failed to ${type} message:`, error);
      throw error;
    }
  };

  const addMessageComment = async (chat_id, messageId, comment) => {
    const payload = {
      teamId: teamId,
      chat_id,
      messageId,
      workflowCase: 7,
      comment,
    };
    try {
      const { data } = await axios.post(defaultConfig.apiUrl, payload, {
        headers: { "Content-Type": "application/json" },
      });

      updateStateFromApiResponse(data, {
        setChatHistory,
        setMessages,
        setShowFeedback,
      });
      return data;
    } catch (error) {
      console.error("Failed to add comment:", error);
      throw error;
    }
  };

  const addChatComment = async (comment) => {
    const payload = {
      teamId: teamId,
      chat_id: chatId,
      workflowCase: 10,
      chatComment: comment,
    };
    try {
      const { data } = await axios.post(defaultConfig.apiUrl, payload, {
        headers: { "Content-Type": "application/json" },
      });

      updateStateFromApiResponse(data, {
        setChatHistory,
        setMessages,
        setShowFeedback,
      });
      return data;
    } catch (error) {
      console.error("Failed to add comment:", error);
      throw error;
    }
  };

  // Start New Chat
  const startNewChat = () => {
    setChatId(null);
    setHasStarted(false);
    setShowFeedback(false);
    setMessages([
      {
        sender: "bot",
        text: initialMessage,
      },
    ]);
  };

  const contextValue = {
    // defaultConfig
    ...defaultConfig,
    // Dynamic Config
    tenantId,
    teamId,
    // Chat State
    messages,
    isBotTyping,
    hasStarted,
    chatId,
    chatHistory,
    isLoadingHistory,
    isChatLoading,
    isInitialLoad,
    teamPrompts,
    teamMembers,
    tenantBranding,
    showFeedback,
    // Chat Actions
    setShowFeedback,
    sendMessage,
    setMessages,
    setChatId,
    fetchChatHistory,
    loadChatById,
    startNewChat,
    handleMessageFeedback,
    handleChatFeedback,
    addMessageComment,
    addChatComment,
  };

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
}

// ____________**___________________**___________________**_________________**____________________**________________**_______________**

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
}

// Hook to get theme colors
export function useTheme() {
  const { primaryColor, secondaryColor, dashboardHeaderColor, tenantBranding } =
    useAppContext();
  // Use tenant branding colors if available, otherwise fallback to defaultConfig
  return {
    primaryColor: tenantBranding?.primaryColor || primaryColor,
    secondaryColor: tenantBranding?.secondaryColor || secondaryColor,
    dashboardHeaderColor:
      tenantBranding?.dashboardHeaderColor || dashboardHeaderColor,
  };
}

// Hook to get branding
export function useBranding() {
  const { logoUrl, appName, tenantBranding } = useAppContext();
  return {
    logoUrl: tenantBranding?.logoUrl || logoUrl,
    appName,
  };
}

// Hook to get sample prompts
export function useSamplePrompts() {
  const { samplePrompts, teamPrompts } = useAppContext();
  // Use team prompts from API if available, otherwise fallback to defaultConfig
  return teamPrompts && teamPrompts.length > 0 ? teamPrompts : [];
}

// Hook to get user info
export function useUser() {
  const { user } = useAppContext();
  return user;
}

// Hook to get team info
export function useTeam() {
  const { team, teamMembers } = useAppContext();
  return { team, teamMembers };
}

// Hook to get tenant branding (from API response)
export function useTenantBranding() {
  const { tenantBranding } = useAppContext();
  return tenantBranding;
}

// Hook to get chat history
export function useChatHistory() {
  const {
    chatHistory,
    isLoadingHistory,
    fetchChatHistory,
    loadChatById,
    isChatLoading,
    isInitialLoad,
    startNewChat,
  } = useAppContext();
  return {
    chatHistory,
    isLoadingHistory,
    fetchChatHistory,
    loadChatById,
    isChatLoading,
    isInitialLoad,
    startNewChat,
  };
}

// Hook to get chat state and actions
export function useChat() {
  const { messages, isBotTyping, hasStarted, sendMessage } = useAppContext();
  return { messages, isBotTyping, hasStarted, sendMessage };
}

// Hook to get tenantId and teamId
export function useConfig() {
  const { tenantId, teamId, apiUrl } = useAppContext();
  return { tenantId, teamId, apiUrl };
}

// Hook to get full chat context (including chat ID and setters)
export function useChatContext() {
  const {
    messages,
    isBotTyping,
    hasStarted,
    chatId,
    sendMessage,
    setMessages,
    setChatId,
    handleMessageFeedback,
    handleChatFeedback,
    addMessageComment,
    addChatComment,
    showFeedback,
    setShowFeedback,
  } = useAppContext();
  return {
    messages,
    isBotTyping,
    hasStarted,
    chatId,
    sendMessage,
    setMessages,
    setChatId,
    handleMessageFeedback,
    handleChatFeedback,
    addMessageComment,
    addChatComment,
    showFeedback,
    setShowFeedback,
  };
}
