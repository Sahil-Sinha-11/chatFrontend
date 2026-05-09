import axios from 'axios';
import { Message } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
});

function historyForAPI(messages: Message[]) {
  return messages.map((m) => ({ role: m.role, content: m.content }));
}

export async function sendMessage(message: string, history: Message[]) {
  const { data } = await api.post('/api/chat', {
    message,
    history: historyForAPI(history),
  });
  return data.response as string;
}

export async function uploadImage(file: File, message: string) {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('message', message || 'Describe this image in detail.');

  const { data } = await api.post('/api/upload/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.response as string;
}

export async function uploadDocument(file: File, message: string, history: Message[]) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('message', message || 'Summarize this document.');
  formData.append('history', JSON.stringify(historyForAPI(history)));

  const { data } = await api.post('/api/upload/document', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.response as string;
}

export async function resetConversation() {
  const { data } = await api.post('/api/chat/reset');
  return data;
}
