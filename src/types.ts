export type ScriptPlatform = 
  | 'reels' 
  | 'tiktok' 
  | 'ads' 
  | 'post' 
  | 'youtube_shorts' 
  | 'podcast';

export type ScriptStatus = 'draft' | 'audio_ready' | 'published';

export type GeminiVoiceName = 'Kore' | 'Puck' | 'Fenrir' | 'Zephyr' | 'Charon' | 'Aoede';

export interface ScriptItem {
  id: string;
  folderId: string;
  title: string;
  platform: ScriptPlatform;
  status: ScriptStatus;
  fullText: string;
  hook?: string;
  body?: string;
  cta?: string;
  voiceName: GeminiVoiceName;
  voiceSpeed: number; // 0.8 to 1.5
  toneInstruction: string;
  bgMusicTrack?: string;
  bgMusicVolume?: number; // 0 to 1
  audioUrl?: string; // data:audio/wav;base64,...
  audioDuration?: number; // in seconds
  updatedAt: string;
  createdAt: string;
  tags?: string[];
  paragraphAudios?: { index: number; text: string; audioUrl?: string }[];
}

export interface Folder {
  id: string;
  name: string;
  iconName: string;
  color: string;
  description?: string;
  createdAt: string;
  isDefault?: boolean;
}

export interface VoiceProfile {
  id: GeminiVoiceName;
  name: string;
  gender: 'femenina' | 'masculino';
  style: string;
  description: string;
  bestFor: string[];
  avatarColor: string;
  tags: string[];
}

export interface BgMusicTrack {
  id: string;
  name: string;
  category: string;
  bpm: number;
  mood: string;
}

export interface AIScriptRequest {
  prompt: string;
  platform: string;
  tone: string;
  duration: string;
  targetAudience: string;
  action?: 'create' | 'enhance';
}

export interface GeneratedAIScriptResponse {
  title: string;
  hook: string;
  body: string;
  cta: string;
  fullScript: string;
  toneNotes: string;
  estimatedDurationSeconds: number;
  suggestedVisuals: string[];
  tags: string[];
}
