export type ChatLang = 'en' | 'hi' | 'hinglish';

export type ChatRole = 'user' | 'assistant';

export type ChatAction = {
  label: string;
  href: string;
};

export type ChatApiMessage = {
  role: ChatRole;
  content: string;
};

export type ChatApiReply = {
  reply: string;
  intent: string;
  lang: ChatLang;
  engine: 'llm' | 'studio';
  suggestions: string[];
  cta?: ChatAction;
  handoff?: boolean;
};
