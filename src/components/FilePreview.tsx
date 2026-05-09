import { FileText, X, Image } from 'lucide-react';
import { motion } from 'framer-motion';
import { UploadedFile } from '../types';

interface Props {
  file: UploadedFile;
  onRemove: () => void;
}

export function FilePreview({ file, onRemove }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="relative inline-flex items-center gap-2 glass-card px-3 py-2 rounded-xl max-w-xs"
    >
      {file.type === 'image' && file.preview ? (
        <img src={file.preview} alt={file.name} className="w-10 h-10 object-cover rounded-lg" />
      ) : (
        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
          {file.type === 'image' ? (
            <Image size={18} className="text-blue-400" />
          ) : (
            <FileText size={18} className="text-blue-400" />
          )}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">{file.name}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{file.type}</p>
      </div>
      <button
        onClick={onRemove}
        className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
      >
        <X size={14} className="text-gray-500 dark:text-gray-400" />
      </button>
    </motion.div>
  );
}
