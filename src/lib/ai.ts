import { supabase } from './supabase';

export type PredictionStatus = 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled';

export type ImagePrediction = {
  id: string;
  status: PredictionStatus;
  outputUrl: string | null;
  error: string | null;
  raw?: unknown;
};

type GenerateImageParams = {
  prompt: string;
  inputImage?: string;
  aspectRatio: string;
  quality?: 'draft' | 'standard' | 'ultra';
  modelId: string;
  provider: 'replicate' | 'fal';
  advanced?: Record<string, string | number | boolean>;
};

const invokeGenerateImage = async (body: Record<string, unknown>): Promise<ImagePrediction> => {
  const { data, error } = await supabase.functions.invoke<ImagePrediction>('generate-image', {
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
  async generateImage(params: GenerateImageParams) {
    return invokeGenerateImage({
      action: 'create',
      prompt: params.prompt,
      input_image: params.inputImage,
      aspect_ratio: params.aspectRatio,
      quality: params.quality,
      model_id: params.modelId,
      provider: params.provider,
      advanced: params.advanced ?? {},
    });
  },

  async checkStatus(predictionId: string) {
    return invokeGenerateImage({
      action: 'check',
      prediction_id: predictionId,
    });
  },
};
