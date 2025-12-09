import ChatWindow from "../components/ui/ChatWindow";
import InputBar from "../components/ui/InputBar";
import SamplePrompts from "../components/ui/SamplePrompts";
import { useChat, useChatContext, useChatHistory } from "../context/AppContext";

export default function ChatPage() {
  const { messages, isBotTyping, hasStarted, sendMessage } = useChat();
  const { isInitialLoad } = useChatHistory();
  const { chatId } = useChatContext();

  // Skeleton loader for initial load
  if (isInitialLoad) {
    return (
      <div className="flex flex-col h-full">
        {/* Chat Messages Area Skeleton */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 md:px-12 lg:px-24 py-4 sm:py-6">
          <div className="max-w-full sm:max-w-3xl lg:max-w-4xl mx-auto flex flex-col gap-4">
            {/* Bot message skeleton */}
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse flex-shrink-0"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Input Area Skeleton */}
        <div className="px-4 sm:px-8 md:px-12 lg:px-24 pb-4 sm:pb-6">
          <div className="max-w-full sm:max-w-3xl lg:max-w-4xl mx-auto space-y-4">
            {/* Sample prompts skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[...Array(3)].map((_, idx) => (
                <div
                  key={idx}
                  className="h-16 bg-gray-100 rounded-xl animate-pulse"
                  style={{ animationDelay: `${idx * 100}ms` }}
                ></div>
              ))}
            </div>
            {/* Input bar skeleton */}
            <div className="h-12 sm:h-14 bg-white border border-gray-200 rounded-xl animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 md:px-12 lg:px-24 py-4 sm:py-6">
        <div className="max-w-full sm:max-w-3xl lg:max-w-4xl mx-auto">
          <ChatWindow messages={messages} isBotTyping={isBotTyping} />
        </div>
      </div>

      {/* Input Area */}
      <div className="px-4 sm:px-8 md:px-12 lg:px-24 pb-4 sm:pb-6">
        <div className="max-w-full sm:max-w-3xl lg:max-w-4xl mx-auto">
          {!hasStarted && !chatId && (
            <div className="mt-2 sm:mt-4">
              <SamplePrompts onPrompt={sendMessage} />
            </div>
          )}
          <InputBar
            onSend={sendMessage}
            disabled={isBotTyping}
            messages={messages}
          />
        </div>
      </div>
    </div>
  );
}
