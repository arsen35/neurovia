export type AspectRatio = '1:1' | '4:3' | '3:4' | '16:9' | '9:16';

export type Quality = 'draft' | 'standard' | 'ultra';

export type Generation = {
  id: string;
  image_url: string;
  prompt: string | null;
  created_at: string;
  quality: Quality | string | null;
  ratio: AspectRatio | string | null;
  status: string | null;
};
