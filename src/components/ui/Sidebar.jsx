import {
  PenSquare,
  Eye,
  Users,
  Search,
  TrendingUp,
  PenTool,
  FileText,
  PlusIcon,
  X,
  ChevronLeft,
} from "lucide-react";
import { useState, useEffect } from "react";
import IconButton from "../common/IconButton";
import Badge from "../common/Badge";
import TeamComposition from "./TeamComposition";
import {
  useTheme,
  useChatHistory,
  useChatContext,
  useTeam,
} from "../../context/AppContext";

export default function Sidebar({ isOpen, onClose }) {
  const { primaryColor } = useTheme();
  const {
    chatHistory,
    isLoadingHistory,
    loadChatById,
    isChatLoading,
    isInitialLoad,
    startNewChat,
  } = useChatHistory();

  const { chatId, setShowFeedback } = useChatContext();

  // Track window width for dynamic button positioning
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 0
  );

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleChatClick = (chatId) => {
    setShowFeedback(false);
    loadChatById(chatId);
    // Close sidebar on mobile after selecting a chat
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  // const teamMembers = [
  //   { id: 1, role: "Teamleider", icon: Users, active: true },
  //   { id: 2, role: "SEO specialist", icon: Search, active: false },
  //   { id: 3, role: "Digitaal strateeg", icon: TrendingUp, active: false },
  //   { id: 4, role: "UX designer", icon: PenTool, active: false },
  //   { id: 5, role: "Contentspecialist", icon: FileText, active: false },
  // ];

  const reversedChatHistory = [...chatHistory].reverse();

  // SKELETON VIEW
  if (isInitialLoad) {
    return (
      <aside className="hidden md:flex w-80 h-full p-6 flex-col gap-6 bg-gray-50">
        <div className="flex-1 bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-pulse" />
        <div className="flex-1 bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-pulse" />
        <div className="h-12 bg-white rounded-xl border border-gray-200 animate-pulse" />
      </aside>
    );
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Close Button - Outside Sidebar */}
      {isOpen && (
        <button
          type="button"
          className="fixed top-4 z-[60] md:hidden p-2 rounded-full bg-white shadow-lg hover:bg-gray-100 transition"
          style={{
            left:
              windowWidth >= 376
                ? "calc(320px + 0.5rem)"
                : "calc(320px - 1.5rem)",
          }}
          onClick={onClose}
          aria-label="Close navigation sidebar"
        >
          <ChevronLeft size={24} className="text-gray-700" />
        </button>
      )}

      {/* Sidebar */}
      <aside
        role="navigation"
        aria-label="Chat sidebar"
        className={`
          fixed md:relative inset-y-0 left-0 z-50 md:z-0
          w-80
          h-full bg-gray-50 p-4 sm:p-6 
          flex flex-col gap-4 overflow-hidden min-h-0
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* Chat History Section - 50% */}
        <section
          className="bg-white rounded-[25px] p-3 pl-5 shadow-sm border border-gray-300 flex flex-col min-h-0"
          style={{ flex: "0 0 50%" }}
        >
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">
              Chat geschiedenis
            </h2>
            <IconButton
              icon={PlusIcon}
              size="md"
              onClick={() => {
                onClose();
                startNewChat();
              }}
              aria-label="Start new chat"
            />
          </div>

          <div
            className="flex-1 overflow-y-auto flex flex-col gap-2.5"
            role="list"
            aria-label="Chat history"
          >
            {isLoadingHistory ? (
              <div
                className="text-center text-sm text-gray-500 py-4"
                role="status"
                aria-live="polite"
              >
                Loading...
              </div>
            ) : chatHistory.length === 0 ? (
              <div
                className="text-center text-sm text-gray-500 py-4"
                role="status"
              >
                No chat history yet
              </div>
            ) : (
              reversedChatHistory.map((chat) => (
                <div key={chat.id} role="listitem">
                  <button
                    type="button"
                    className={`text-left text-sm ${
                      chat.id === chatId ? "font-bold" : ""
                    } text-gray-900 hover:bg-gray-50 hover:font-semibold py-1 rounded-lg transition w-full`}
                    title={chat.title}
                    onClick={() => handleChatClick(chat.id)}
                    aria-current={chat.id === chatId ? "page" : undefined}
                    aria-label={`Open chat: ${chat.title}`}
                  >
                    {chat.title.length > 30
                      ? chat.title.slice(0, 30) + "..."
                      : chat.title}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Team Composition Section - 40% */}
        <TeamComposition />

        {/* Team Settings Button - 5% */}
        <button
          type="button"
          className="w-full py-3 px-4 bg-white rounded-[25px] border border-gray-400 text-sm font-medium text-gray-700 hover:bg-gray-50 transition flex items-center justify-center gap-2 shadow-sm"
          style={{ flex: "0 0 5%" }}
          aria-label="Team settings"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="4" y1="21" x2="4" y2="14" />
            <line x1="4" y1="10" x2="4" y2="3" />
            <line x1="12" y1="21" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12" y2="3" />
            <line x1="20" y1="21" x2="20" y2="16" />
            <line x1="20" y1="12" x2="20" y2="3" />
            <line x1="1" y1="14" x2="7" y2="14" />
            <line x1="9" y1="8" x2="15" y2="8" />
            <line x1="17" y1="16" x2="23" y2="16" />
          </svg>
          Team instellingen
        </button>
      </aside>
    </>
  );
}
