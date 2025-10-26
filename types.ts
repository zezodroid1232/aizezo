export interface GroundingSource {
  web: {
    uri: string;
    title: string;
  };
}

export interface SearchResult {
  text: string;
  sources: GroundingSource[];
}

export type SearchMode = 'general' | 'url' | 'pdf' | 'image' | 'chat';

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  isTyping?: boolean;
  sources?: GroundingSource[];
}
