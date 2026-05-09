import { useState, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send, Paperclip, Image, X, AlertCircle } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { FilePreview } from './FilePreview';
import { UploadedFile } from '../types';

interface Props {
  inputValue: string;
  onInputChange: (v: string) => void;
}

export function ChatInput({ inputValue, onInputChange }: Props) {
  const { sendChatMessage, isLoading, error, clearError, pendingFile, setPendingFile } = useChat();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const submit = useCallback(async () => {
    const text = inputValue.trim();
    if (!text && !pendingFile) return;
    onInputChange('');
    await sendChatMessage(text, pendingFile);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [inputValue, pendingFile, sendChatMessage, onInputChange]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onInputChange(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px';
  };

  const handleFile = (file: File) => {
    const isImage = file.type.startsWith('image/');
    const isDoc = file.name.endsWith('.pdf') || file.name.endsWith('.txt');

    if (!isImage && !isDoc) return;

    const uploadedFile: UploadedFile = {
      name: file.name,
      type: isImage ? 'image' : 'document',
      file,
      preview: isImage ? URL.createObjectURL(file) : undefined,
    };
    setPendingFile(uploadedFile);
  };

  const handleImageInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleDocInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="px-4 pb-4 pt-2 max-w-3xl mx-auto w-full">
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex items-center gap-2 mb-3 px-3 py-2 bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-700 rounded-xl text-sm text-rose-600 dark:text-rose-300"
          >
            <AlertCircle size={14} />
            <span className="flex-1">{error}</span>
            <button onClick={clearError}>
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pendingFile && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mb-2"
          >
            <FilePreview file={pendingFile} onRemove={() => setPendingFile(null)} />
          </motion.div>
        )}
      </AnimatePresence>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`glass-card rounded-2xl transition-all duration-200 ${
          dragOver ? 'ring-2 ring-blue-400 ring-offset-2' : ''
        }`}
      >
        <div className="flex items-end gap-2 p-3">
          <div className="flex gap-1">
            <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageInput} />
            <input ref={docInputRef} type="file" accept=".pdf,.txt" className="hidden" onChange={handleDocInput} />
            <button
              onClick={() => imageInputRef.current?.click()}
              className="p-2 rounded-xl text-gray-400 hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all"
              title="Upload image"
            >
              <Image size={18} />
            </button>
            <button
              onClick={() => docInputRef.current?.click()}
              className="p-2 rounded-xl text-gray-400 hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all"
              title="Upload PDF or TXT"
            >
              <Paperclip size={18} />
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Message Gemini... (Enter to send, Shift+Enter for new line)"
            rows={1}
            disabled={isLoading}
            className="flex-1 bg-transparent resize-none outline-none text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 py-1.5 max-h-40 leading-relaxed disabled:opacity-60"
          />

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={submit}
            disabled={isLoading || (!inputValue.trim() && !pendingFile)}
            className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-blue-500/30 transition-all"
          >
            <Send size={16} />
          </motion.button>
        </div>
      </div>
      <p className="text-center text-[11px] text-gray-400 dark:text-gray-600 mt-2">
        Gemini can make mistakes. Verify important information.
      </p>
    </div>
  );
}
