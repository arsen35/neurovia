export type AspectRatio = '1:1' | '4:3' | '3:4' | '16:9' | '9:16';

export type Quality = 'draft' | 'standard' | 'ultra';

export type AiProvider = 'replicate' | 'fal';

export type Generation = {
  id: string;
  image_url: string; // for backward compatibility, stores thumbnail or video thumbnail
  video_url?: string; // for video generations
  prompt: string | null;
  created_at: string;
  quality: Quality | string | null;
  ratio: AspectRatio | string | null;
  duration?: number; // in seconds
  fps?: number;
  status: string | null;
};
