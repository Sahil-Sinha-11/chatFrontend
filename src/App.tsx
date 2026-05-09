import { useState } from 'react';
import { ChatProvider } from './context/ChatContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ChatWindow } from './components/ChatWindow';
import { ChatInput } from './components/ChatInput';

function ChatLayout() {
  const [inputValue, setInputValue] = useState('');

  const handleSuggestion = (text: string) => {
    setInputValue(text);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 h-full">
        <Header />
        <ChatWindow onSuggestion={handleSuggestion} />
        <ChatInput inputValue={inputValue} onInputChange={setInputValue} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ChatProvider>
      <ChatLayout />
    </ChatProvider>
  );
}
