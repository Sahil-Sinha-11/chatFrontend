import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Message, Conversation, Theme, UploadedFile } from '../types';
import { sendMessage, uploadImage, uploadDocument, resetConversation } from '../services/api';

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function newConversation(): Conversation {
  return {
    id: generateId(),
    title: 'New Chat',
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

interface ChatContextValue {
  conversations: Conversation[];
  activeConversationId: string;
  activeConversation: Conversation;
  theme: Theme;
  isLoading: boolean;
  error: string | null;
  pendingFile: UploadedFile | null;
  sidebarOpen: boolean;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  selectConversation: (id: string) => void;
  createConversation: () => void;
  deleteConversation: (id: string) => void;
  sendChatMessage: (text: string, file?: UploadedFile | null) => Promise<void>;
  clearConversation: () => void;
  setPendingFile: (f: UploadedFile | null) => void;
  clearError: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

const STORAGE_KEY = 'gemini_chatbot_conversations';
const THEME_KEY = 'gemini_chatbot_theme';

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Conversation[];
        return parsed.map((c) => ({
          ...c,
          createdAt: new Date(c.createdAt),
          updatedAt: new Date(c.updatedAt),
          messages: c.messages.map((m) => ({ ...m, timestamp: new Date(m.timestamp) })),
        }));
      }
    } catch {}
    return [newConversation()];
  });

  const [activeConversationId, setActiveConversationId] = useState<string>(
    () => conversations[0]?.id ?? ''
  );
  const [theme, setThemeState] = useState<Theme>(() => {
    return (localStorage.getItem(THEME_KEY) as Theme) || 'dark';
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<UploadedFile | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const activeConversation = conversations.find((c) => c.id === activeConversationId) ?? conversations[0];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, []);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);
  const toggleTheme = useCallback(() => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const toggleSidebar = useCallback(() => setSidebarOpen((o) => !o), []);

  const updateConversation = useCallback((id: string, updater: (c: Conversation) => Conversation) => {
    setConversations((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
  }, []);

  const addMessage = useCallback(
    (convId: string, message: Message) => {
      updateConversation(convId, (c) => {
        const messages = [...c.messages, message];
        const title =
          c.messages.length === 0 && message.role === 'user'
            ? message.content.slice(0, 40) + (message.content.length > 40 ? '...' : '')
            : c.title;
        return { ...c, messages, title, updatedAt: new Date() };
      });
    },
    [updateConversation]
  );

  const selectConversation = useCallback((id: string) => setActiveConversationId(id), []);

  const createConversation = useCallback(() => {
    const conv = newConversation();
    setConversations((prev) => [conv, ...prev]);
    setActiveConversationId(conv.id);
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const next = prev.filter((c) => c.id !== id);
        if (next.length === 0) {
          const fresh = newConversation();
          setActiveConversationId(fresh.id);
          return [fresh];
        }
        if (id === activeConversationId) {
          setActiveConversationId(next[0].id);
        }
        return next;
      });
    },
    [activeConversationId]
  );

  const clearConversation = useCallback(async () => {
    updateConversation(activeConversationId, (c) => ({
      ...c,
      messages: [],
      title: 'New Chat',
      updatedAt: new Date(),
    }));
    await resetConversation().catch(() => {});
  }, [activeConversationId, updateConversation]);

  const sendChatMessage = useCallback(
    async (text: string, file?: UploadedFile | null) => {
      if (!text.trim() && !file) return;

      const convId = activeConversationId;
      const userMessage: Message = {
        id: generateId(),
        role: 'user',
        content: text,
        timestamp: new Date(),
        fileName: file?.name,
        fileType: file?.type,
        imageUrl: file?.type === 'image' ? file.preview : undefined,
      };

      addMessage(convId, userMessage);
      setIsLoading(true);
      setError(null);

      try {
        const currentMessages = [...(activeConversation?.messages ?? []), userMessage];
        let responseText: string;

        if (file?.type === 'image') {
          responseText = await uploadImage(file.file, text);
        } else if (file?.type === 'document') {
          responseText = await uploadDocument(file.file, text, currentMessages);
        } else {
          responseText = await sendMessage(text, currentMessages);
        }

        const assistantMessage: Message = {
          id: generateId(),
          role: 'assistant',
          content: responseText,
          timestamp: new Date(),
        };
        addMessage(convId, assistantMessage);
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Failed to get a response. Please check your API key and try again.';
        setError(msg);
      } finally {
        setIsLoading(false);
        setPendingFile(null);
      }
    },
    [activeConversationId, activeConversation, addMessage]
  );

  const clearError = useCallback(() => setError(null), []);

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversationId,
        activeConversation,
        theme,
        isLoading,
        error,
        pendingFile,
        sidebarOpen,
        setTheme,
        toggleTheme,
        toggleSidebar,
        selectConversation,
        createConversation,
        deleteConversation,
        sendChatMessage,
        clearConversation,
        setPendingFile,
        clearError,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
