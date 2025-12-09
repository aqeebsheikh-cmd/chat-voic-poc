import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const filterValidChatHistory = (chatHistory) => {
  if (!chatHistory || !Array.isArray(chatHistory)) return [];
  return chatHistory.filter((item) => item.title && item.title.trim() !== "");
};

const extractValidTeamPrompts = (teamPromptsData) => {
  if (
    !teamPromptsData ||
    !Array.isArray(teamPromptsData) ||
    teamPromptsData.length === 0
  ) {
    return [];
  }

  const prompts = teamPromptsData[0];
  return [
    prompts.starter_prompt_1,
    prompts.starter_prompt_2,
    prompts.starter_prompt_3,
  ].filter((prompt) => prompt && prompt.trim() !== "");
};

const transformMessages = (apiMessages) => {
  if (!Array.isArray(apiMessages)) return [];
  return apiMessages.map((msg) => ({
    sender: msg.sender_type === "AI" ? "bot" : "user",
    text: msg.content,
    ...msg,
  }));
};

/**
 * Updates state from API response data
 * Handles chatHistory, teamPrompts, tenantBranding, messages, and showFeedback
 */
export const updateStateFromApiResponse = (
  data,
  {
    setChatHistory,
    setTeamPrompts,
    setTenantBranding,
    setMessages,
    setShowFeedback,
    setTeamMembers,
  }
) => {
  // Update show feedback flag
  if (setShowFeedback && data?.showChatFeedback !== undefined) {
    setShowFeedback(!!data.showChatFeedback);
  }

  // Update chat history
  if (setChatHistory && data.chatHistory) {
    const validHistory = filterValidChatHistory(data.chatHistory);
    setChatHistory(validHistory);
  }

  // Update team prompts
  if (setTeamPrompts && data.teamPrompts) {
    if (data.teamPrompts.length > 0) {
      setTeamPrompts(data.teamPrompts);
    }
  }

  // Update team members
  if (setTeamMembers && data.teamMembers) {
    setTeamMembers(data.teamMembers);
  }

  // Update tenant branding
  if (setTenantBranding && data.tenantBranding) {
    setTenantBranding(data.tenantBranding);
  }

  // Update messages
  if (setMessages) {
    const allMessages = data.chatMessagees || data.chatMessages || [];
    if (Array.isArray(allMessages) && allMessages.length > 0) {
      const newMessages = transformMessages(allMessages);
      setMessages(newMessages);
    }
  }
};
