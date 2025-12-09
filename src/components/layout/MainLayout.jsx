import { useState } from "react";
import Header from "./Header";
import Sidebar from "../ui/Sidebar";
import { AppProvider } from "../../context/AppContext";

export default function MainLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <AppProvider>
      <div className="flex flex-col h-screen bg-[#ffffff]">
        {/* Skip to main content link for keyboard users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded"
        >
          Skip to main content
        </a>

        {/* Header */}
        <Header onMenuClick={toggleSidebar} />

        {/* Main Content Area */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

          {/* Main Content */}
          <main
            id="main-content"
            className="flex-1 overflow-hidden"
            role="main"
          >
            {children}
          </main>
        </div>
      </div>
    </AppProvider>
  );
}
