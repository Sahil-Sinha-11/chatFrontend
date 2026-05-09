import { Menu, Sparkles } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const { toggleSidebar, sidebarOpen, activeConversation } = useChat();

  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-4 border-b border-gray-200/50 dark:border-white/10 glass-card rounded-none">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
        >
          <Menu size={18} />
        </button>
        {!sidebarOpen && (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Sparkles size={12} className="text-white" />
            </div>
            <span className="font-semibold text-gray-800 dark:text-white text-sm">Gemini Chat</span>
          </div>
        )}
        {sidebarOpen && (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate max-w-xs">
            {activeConversation?.title || 'New Chat'}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        <div className="hidden sm:block">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
