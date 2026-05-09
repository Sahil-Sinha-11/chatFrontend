import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, MessageSquare, X, Sparkles } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { ThemeToggle } from './ThemeToggle';
import { Conversation } from '../types';

function ConversationItem({
  conv,
  isActive,
  onSelect,
  onDelete,
}: {
  conv: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
        isActive
          ? 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border border-blue-500/30'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
      }`}
      onClick={onSelect}
    >
      <MessageSquare size={14} className="shrink-0" />
      <span className="flex-1 text-sm truncate">{conv.title}</span>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/30 hover:text-rose-500 transition-all"
      >
        <Trash2 size={12} />
      </button>
    </motion.div>
  );
}

export function Sidebar() {
  const {
    conversations,
    activeConversationId,
    sidebarOpen,
    toggleSidebar,
    selectConversation,
    createConversation,
    deleteConversation,
    clearConversation,
  } = useChat();

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={toggleSidebar}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 260 : 0, opacity: sidebarOpen ? 1 : 0 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="h-full overflow-hidden shrink-0 sidebar-glass border-r border-gray-200/50 dark:border-white/10 flex flex-col z-30 fixed lg:relative lg:z-auto"
        style={{ minWidth: 0 }}
      >
        <div className="flex flex-col h-full w-[260px]">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200/50 dark:border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Sparkles size={14} className="text-white" />
              </div>
              <span className="font-semibold text-gray-800 dark:text-white text-sm">Gemini Chat</span>
            </div>
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors lg:hidden"
            >
              <X size={16} />
            </button>
          </div>

          {/* New Chat Button */}
          <div className="px-3 pt-3 pb-2">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={createConversation}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all"
            >
              <Plus size={16} />
              New Chat
            </motion.button>
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 scrollbar-thin">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-600 px-3 pb-1 uppercase tracking-wide">
              Recent
            </p>
            <AnimatePresence>
              {conversations.map((conv) => (
                <ConversationItem
                  key={conv.id}
                  conv={conv}
                  isActive={conv.id === activeConversationId}
                  onSelect={() => selectConversation(conv.id)}
                  onDelete={() => deleteConversation(conv.id)}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="px-3 py-3 border-t border-gray-200/50 dark:border-white/10 flex items-center justify-between">
            <button
              onClick={clearConversation}
              className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-rose-500 transition-colors px-2 py-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20"
            >
              <Trash2 size={12} />
              Clear chat
            </button>
            <ThemeToggle />
          </div>
        </div>
      </motion.aside>
    </>
  );
}
