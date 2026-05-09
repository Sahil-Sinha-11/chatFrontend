export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  imageUrl?: string;
  fileName?: string;
  fileType?: 'image' | 'document';
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UploadedFile {
  name: string;
  type: 'image' | 'document';
  preview?: string;
  file: File;
}

export type Theme = 'light' | 'dark';
