const { GoogleGenAI } = require('@google/genai');

const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-3-flash-preview';

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  return new GoogleGenAI({ apiKey });
}

function normalizeRole(role) {
  if (role === 'assistant' || role === 'model') return 'model';
  return 'user';
}

function formatHistory(history = []) {
  return history
    .filter((msg) => msg && typeof msg.content === 'string' && msg.content.trim())
    .map((msg) => ({
      role: normalizeRole(msg.role),
      parts: [{ text: msg.content }],
    }));
}

function extractText(response) {
  return response?.text || '';
}

function detectStatus(err) {
  if (typeof err?.status === 'number') return err.status;
  if (typeof err?.response?.status === 'number') return err.response.status;
  const message = String(err?.message || '');
  if (message.includes('429')) return 429;
  if (message.includes('401')) return 401;
  if (message.includes('500') || message.includes('503')) return 503;
  return 500;
}

function buildUpstreamError(err) {
  const status = detectStatus(err);
  const retryAfter =
    err?.headers?.['retry-after']
    || err?.response?.headers?.['retry-after']
    || null;

  let message = err?.message || 'Request to AI provider failed';

  if (status === 429) {
    message = retryAfter
      ? `Rate limit exceeded. Please retry after ${retryAfter} seconds.`
      : 'Rate limit exceeded. Please retry shortly.';
  } else if (status === 401) {
    message = 'Invalid API key. Please verify GEMINI_API_KEY.';
  } else if (status >= 500) {
    message = 'AI provider is temporarily unavailable. Please retry.';
  }

  const wrapped = new Error(message);
  wrapped.status = status;
  wrapped.retryAfter = retryAfter;
  wrapped.cause = err;
  return wrapped;
}

async function generateContent(payload) {
  const client = getClient();
  try {
    return await client.models.generateContent(payload);
  } catch (err) {
    throw buildUpstreamError(err);
  }
}

async function chatWithText(message, history = []) {
  const contents = [
    ...formatHistory(history.slice(0, -1)),
    { role: 'user', parts: [{ text: message }] },
  ];

  const response = await generateContent({
    model: MODEL_NAME,
    contents,
  });

  return extractText(response);
}

async function chatWithImage(message, imageBase64, mimeType, history = []) {
  const contents = [
    ...formatHistory(history.slice(0, -1)),
    {
      role: 'user',
      parts: [
        { text: message || 'Describe this image in detail.' },
        {
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        },
      ],
    },
  ];

  const response = await generateContent({
    model: MODEL_NAME,
    contents,
  });

  return extractText(response);
}

async function chatWithDocument(message, documentText, history = []) {
  const systemContext = `You are an AI assistant analyzing a document. Here is the document content:\n\n${documentText}\n\nAnswer questions about this document.`;

  const contents = [
    { role: 'user', parts: [{ text: systemContext }] },
    ...formatHistory(history.slice(0, -1)),
    { role: 'user', parts: [{ text: message }] },
  ];

  const response = await generateContent({
    model: MODEL_NAME,
    contents,
  });

  return extractText(response);
}

module.exports = {
  chatWithText,
  chatWithImage,
  chatWithDocument,
};
