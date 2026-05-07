import { supabase } from './supabase';

export type PredictionStatus = 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled';

export type MediaPrediction = {
  id: string;
  status: PredictionStatus;
  outputUrl: string | null;
  error: string | null;
  raw?: unknown;
};

type GenerateMediaParams = {
  prompt: string;
  inputImage?: string;
  inputVideo?: string;
  aspectRatio: string;
  quality?: 'draft' | 'standard' | 'ultra';
  duration?: number;
  fps?: number;
  modelId: string;
  provider: 'replicate' | 'fal';
  advanced?: Record<string, string | number | boolean>;
};

const invokeGenerateMedia = async (body: Record<string, unknown>): Promise<MediaPrediction> => {
  const { data, error } = await supabase.functions.invoke<MediaPrediction>('generate-image', {
    body,
  });

  if (error) {
    throw new Error(error.message || 'Edge Function istegi basarisiz oldu.');
  }

  if (!data) {
    throw new Error('Edge Function bos yanit dondurdu.');
  }

  return data;
};

export const aiService = {
  async generateImage(params: GenerateMediaParams) {
    return invokeGenerateMedia({
      action: 'create',
      prompt: params.prompt,
      input_image: params.inputImage,
      input_video: params.inputVideo,
      aspect_ratio: params.aspectRatio,
      quality: params.quality,
      duration: params.duration,
      fps: params.fps,
      model_id: params.modelId,
      provider: params.provider,
      advanced: params.advanced ?? {},
    });
  },

  async checkStatus(predictionId: string) {
    return invokeGenerateMedia({
      action: 'check',
      prediction_id: predictionId,
    });
  },
};
