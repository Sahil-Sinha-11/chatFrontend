import { motion } from 'framer-motion';
import { Sparkles, Image, FileText, MessageCircle } from 'lucide-react';

const suggestions = [
  { icon: MessageCircle, text: 'Explain quantum computing simply', color: 'text-blue-400' },
  { icon: Sparkles, text: 'Write a short story about space travel', color: 'text-amber-400' },
  { icon: Image, text: 'Upload an image for analysis', color: 'text-green-400' },
  { icon: FileText, text: 'Summarize a document for me', color: 'text-rose-400' },
];

interface Props {
  onSuggestion: (text: string) => void;
}

export function EmptyState({ onSuggestion }: Props) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-12 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="mb-6"
      >
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-xl shadow-blue-500/30 mx-auto mb-5">
          <Sparkles size={36} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
          Hello, I'm Gemini
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base max-w-sm">
          Your intelligent AI assistant. Ask me anything, share images, or upload documents.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg"
      >
        {suggestions.map(({ icon: Icon, text, color }, i) => (
          <motion.button
            key={i}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSuggestion(text)}
            className="glass-card p-4 rounded-2xl text-left hover:shadow-lg transition-all duration-200 group"
          >
            <Icon size={18} className={`${color} mb-2`} />
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-snug group-hover:text-gray-800 dark:group-hover:text-white transition-colors">
              {text}
            </p>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
