import { useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useChat } from '../context/ChatContext';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { EmptyState } from './EmptyState';

interface Props {
  onSuggestion: (text: string) => void;
}

export function ChatWindow({ onSuggestion }: Props) {
  const { activeConversation, isLoading } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages, isLoading]);

  const messages = activeConversation?.messages ?? [];

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin py-4">
      {messages.length === 0 ? (
        <EmptyState onSuggestion={onSuggestion} />
      ) : (
        <div className="max-w-3xl mx-auto">
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <MessageBubble key={msg.id} message={msg} index={i} />
            ))}
            {isLoading && <TypingIndicator key="typing" />}
          </AnimatePresence>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
