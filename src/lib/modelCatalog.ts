export type AiProvider = 'replicate' | 'fal';

export type AdvancedControl =
  | {
      id: string;
      label: string;
      type: 'select';
      defaultValue: string;
      options: { value: string; label: string }[];
    }
  | {
      id: string;
      label: string;
      type: 'range';
      defaultValue: number;
      min: number;
      max: number;
      step: number;
      display?: (value: number) => string;
    }
  | {
      id: string;
      label: string;
      type: 'toggle';
      defaultValue: boolean;
    };

export type ModelDefinition = {
  id: string;
  apiModelId: string;
  provider: AiProvider;
  label: string;
  shortLabel: string;
  description: string;
  priceText: string;
  supportsImageInput: boolean;
  supportsVideoInput: boolean;
  supportsAudioOutput: boolean;
  controls: AdvancedControl[];
};

const SIZE_OPTIONS = [
  { value: '1K', label: '1K' },
  { value: '2K', label: '2K' },
  { value: '4K', label: '4K' },
];

export const IMAGE_MODELS: ModelDefinition[] = [
  {
    id: 'google/nano-banana-pro',
    apiModelId: 'google/nano-banana-pro',
    provider: 'replicate',
    label: 'Gemini 3 Pro Image (Nano Banana Pro)',
    shortLabel: 'Nano Banana Pro',
    description: 'Yuksek kalite urun ve referans gorsel duzenleme.',
    priceText: '$0.15-$0.30 / image',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'resolution',
        label: 'Resolution',
        type: 'select',
        defaultValue: '2K',
        options: SIZE_OPTIONS,
      },
    ],
  },
  {
    id: 'google/nano-banana',
    apiModelId: 'google/nano-banana',
    provider: 'replicate',
    label: 'Gemini 2.5 Flash Image (Nano Banana)',
    shortLabel: 'Nano Banana',
    description: 'Daha hizli ve dusuk maliyetli imaj uretimi.',
    priceText: '$0.039 / image',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: false,
    controls: [],
  },
  {
    id: 'bytedance/seedream-4.5',
    apiModelId: 'bytedance/seedream-4.5',
    provider: 'replicate',
    label: 'Seedream 4.5',
    shortLabel: 'Seedream 4.5',
    description: 'Urun sahnesi, stil transferi ve genis referans destegi.',
    priceText: '$0.02-$0.04 / image',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'size',
        label: 'Size',
        type: 'select',
        defaultValue: '2K',
        options: SIZE_OPTIONS,
      },
    ],
  },
  {
    id: 'qwen/qwen-image-edit-plus',
    apiModelId: 'qwen/qwen-image-edit-plus',
    provider: 'replicate',
    label: 'Qwen Image Edit 2509',
    shortLabel: 'Qwen Edit',
    description: 'Kompozisyon ve obje duzenleme odakli model.',
    priceText: '$0.03 / image',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'quality',
        label: 'Output quality',
        type: 'range',
        defaultValue: 95,
        min: 50,
        max: 100,
        step: 1,
        display: (value) => `${value}`,
      },
      {
        id: 'disable_safety_checker',
        label: 'Disable safety checker',
        type: 'toggle',
        defaultValue: false,
      },
    ],
  },
  {
    id: 'black-forest-labs/flux-kontext-pro',
    apiModelId: 'black-forest-labs/flux-kontext-pro',
    provider: 'replicate',
    label: 'Flux Kontext Pro',
    shortLabel: 'Kontext Pro',
    description: 'Prompt kontrollu profesyonel gorsel duzenleme.',
    priceText: '~$0.04 / image',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'prompt_upsampling',
        label: 'Prompt upsampling',
        type: 'toggle',
        defaultValue: false,
      },
    ],
  },
  {
    id: 'fal/flux-schnell',
    apiModelId: 'fal-ai/flux/schnell',
    provider: 'fal',
    label: 'FLUX Schnell (fal.ai)',
    shortLabel: 'FLUX Schnell',
    description: 'Cok hizli taslak uretim ve varyasyon denemeleri.',
    priceText: '~$0.003 / image',
    supportsImageInput: false,
    supportsVideoInput: false,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'size',
        label: 'Size',
        type: 'select',
        defaultValue: '1K',
        options: SIZE_OPTIONS,
      },
      {
        id: 'num_inference_steps',
        label: 'Steps',
        type: 'range',
        defaultValue: 4,
        min: 1,
        max: 8,
        step: 1,
      },
    ],
  },
  {
    id: 'fal/flux-dev',
    apiModelId: 'fal-ai/flux/dev',
    provider: 'fal',
    label: 'FLUX Dev (fal.ai)',
    shortLabel: 'FLUX Dev',
    description: 'Dengeli hiz, kalite ve prompt kontrolu.',
    priceText: '~$0.025 / image',
    supportsImageInput: false,
    supportsVideoInput: false,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'size',
        label: 'Size',
        type: 'select',
        defaultValue: '1K',
        options: SIZE_OPTIONS,
      },
      {
        id: 'num_inference_steps',
        label: 'Steps',
        type: 'range',
        defaultValue: 28,
        min: 1,
        max: 50,
        step: 1,
      },
      {
        id: 'guidance_scale',
        label: 'Guidance',
        type: 'range',
        defaultValue: 3.5,
        min: 1,
        max: 20,
        step: 0.5,
      },
    ],
  },
  {
    id: 'fal/ideogram-v3',
    apiModelId: 'fal-ai/ideogram/v3',
    provider: 'fal',
    label: 'Ideogram v3 (fal.ai)',
    shortLabel: 'Ideogram v3',
    description: 'Grafik kompozisyon ve metne yakin tasarim denemeleri.',
    priceText: '~$0.08 / image',
    supportsImageInput: false,
    supportsVideoInput: false,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'size',
        label: 'Size',
        type: 'select',
        defaultValue: '1K',
        options: SIZE_OPTIONS,
      },
    ],
  },
  // Video Models
  {
    id: 'replicate/stable-video-diffusion',
    apiModelId: 'stabilityai/stable-video-diffusion',
    provider: 'replicate',
    label: 'Stable Video Diffusion',
    shortLabel: 'SVD',
    description: 'Generate short videos from images with Stable Video Diffusion.',
    priceText: '~$0.10 / video',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'frames',
        label: 'Frames',
        type: 'range',
        defaultValue: 25,
        min: 10,
        max: 50,
        step: 1,
      },
      {
        id: 'fps',
        label: 'FPS',
        type: 'range',
        defaultValue: 8,
        min: 4,
        max: 30,
        step: 1,
      },
    ],
  },
  {
    id: 'fal/stable-video-diffusion',
    apiModelId: 'fal-ai/stable-video-diffusion',
    provider: 'fal',
    label: 'Stable Video Diffusion (fal.ai)',
    shortLabel: 'SVD (fal)',
    description: 'Generate short videos from images with Stable Video Diffusion on fal.ai.',
    priceText: '~$0.08 / video',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'frames',
        label: 'Frames',
        type: 'range',
        defaultValue: 25,
        min: 10,
        max: 50,
        step: 1,
      },
      {
        id: 'fps',
        label: 'FPS',
        type: 'range',
        defaultValue: 8,
        min: 4,
        max: 30,
        step: 1,
      },
    ],
  },
  {
    id: 'replicate/zeroscope-v2-xl',
    apiModelId: 'anotherjesse/zeroscope-v2-xl',
    provider: 'replicate',
    label: 'ZeroScope XL',
    shortLabel: 'ZeroScope XL',
    description: 'Text-to-video model for generating short video clips.',
    priceText: '~$0.05 / video',
    supportsImageInput: false,
    supportsVideoInput: true,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'duration',
        label: 'Duration (seconds)',
        type: 'range',
        defaultValue: 3,
        min: 2,
        max: 10,
        step: 1,
      },
      {
        id: 'fps',
        label: 'FPS',
        type: 'range',
        defaultValue: 12,
        min: 8,
        max: 24,
        step: 2,
      },
    ],
  },
  {
    id: 'fal/text-to-video-zero',
    apiModelId: 'fal-ai/text-to-video-zero',
    provider: 'fal',
    label: 'Text-to-Video Zero (fal.ai)',
    shortLabel: 'Txt2Vid Zero',
    description: 'Generate videos from text prompts using zero-shot approach.',
    priceText: '~$0.06 / video',
    supportsImageInput: false,
    supportsVideoInput: true,
    supportsAudioOutput: false,
    controls: [
      {
        id: 'duration',
        label: 'Duration (seconds)',
        type: 'range',
        defaultValue: 3,
        min: 2,
        max: 10,
        step: 1,
      },
      {
        id: 'fps',
        label: 'FPS',
        type: 'range',
        defaultValue: 12,
        min: 8,
        max: 24,
        step: 2,
      },
    ],
  },
  // Video + Audio Models (Joint Generation) - PREMIUM
  {
    id: 'fal/seedance-2',
    apiModelId: 'fal-ai/seedance-v2',
    provider: 'fal',
    label: 'Seedance 2.0 (Best)',
    shortLabel: 'Seedance 2.0',
    description: 'En iyi video+audio senkronizasyonu. Profesyonel kalitede mükemmel dudak senkronizasyonu. 40 katmanı Transformer. 1080p. 8-adım DMD-2.',
    priceText: '$0.60 / video',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: true,
    controls: [
      {
        id: 'duration',
        label: 'Duration (seconds)',
        type: 'range',
        defaultValue: 5,
        min: 2,
        max: 30,
        step: 1,
      },
      {
        id: 'fps',
        label: 'FPS',
        type: 'range',
        defaultValue: 24,
        min: 12,
        max: 60,
        step: 2,
      },
      {
        id: 'resolution',
        label: 'Resolution',
        type: 'select',
        defaultValue: '1080p',
        options: [
          { value: '720p', label: '720p' },
          { value: '1080p', label: '1080p' },
        ],
      },
      {
        id: 'seed',
        label: 'Seed',
        type: 'range',
        defaultValue: 0,
        min: 0,
        max: 65535,
        step: 1,
      },
      {
        id: 'quality',
        label: 'Quality',
        type: 'select',
        defaultValue: 'high',
        options: [
          { value: 'standard', label: 'Standard' },
          { value: 'high', label: 'High' },
          { value: 'ultra', label: 'Ultra' },
        ],
      },
      {
        id: 'cfg_scale',
        label: 'CFG Scale',
        type: 'range',
        defaultValue: 7.5,
        min: 1,
        max: 20,
        step: 0.5,
      },
    ],
  },
  {
    id: 'fal/veo-3',
    apiModelId: 'fal-ai/veo-3',
    provider: 'fal',
    label: 'Veo 3 (Google)',
    shortLabel: 'Veo 3',
    description: 'Google tarafından geliştirilmiş ultra-profesyonel video + audio senkronizasyonu. Mükemmel dudak senkronizasyonu ve karakter detayları.',
    priceText: '$0.40 / video',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: true,
    controls: [
      {
        id: 'duration',
        label: 'Duration (seconds)',
        type: 'range',
        defaultValue: 5,
        min: 3,
        max: 8,
        step: 1,
      },
      {
        id: 'resolution',
        label: 'Resolution',
        type: 'select',
        defaultValue: '1080p',
        options: [
          { value: '480p', label: '480p' },
          { value: '720p', label: '720p' },
          { value: '1080p', label: '1080p' },
        ],
      },
      {
        id: 'seed',
        label: 'Seed',
        type: 'range',
        defaultValue: 0,
        min: 0,
        max: 65535,
        step: 1,
      },
      {
        id: 'cfg_scale',
        label: 'CFG Scale',
        type: 'range',
        defaultValue: 6,
        min: 1,
        max: 15,
        step: 0.5,
      },
    ],
  },
  {
    id: 'replicate/ltx-2-full',
    apiModelId: 'lightricks/ltx-2',
    provider: 'replicate',
    label: 'LTX-2 (Full)',
    shortLabel: 'LTX-2 Full',
    description: 'Lightricks LTX-2 tam model. Kaliteli video + audio senkronizasyonu. En yüksek çıktı kalitesi.',
    priceText: '~$0.35 / video',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: true,
    controls: [
      {
        id: 'duration',
        label: 'Duration (seconds)',
        type: 'range',
        defaultValue: 5,
        min: 3,
        max: 20,
        step: 1,
      },
      {
        id: 'fps',
        label: 'FPS',
        type: 'range',
        defaultValue: 24,
        min: 12,
        max: 30,
        step: 2,
      },
      {
        id: 'seed',
        label: 'Seed',
        type: 'range',
        defaultValue: 0,
        min: 0,
        max: 65535,
        step: 1,
      },
    ],
  },
  {
    id: 'replicate/ltx-2-distilled',
    apiModelId: 'lightricks/ltx-2-distilled',
    provider: 'replicate',
    label: 'LTX-2 Distilled',
    shortLabel: 'LTX-2 Fast',
    description: 'Daha hızlı video + audio üretimi. Distilled model - hızlı ve ekonomik.',
    priceText: '~$0.15 / video',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: true,
    controls: [
      {
        id: 'duration',
        label: 'Duration (seconds)',
        type: 'range',
        defaultValue: 5,
        min: 3,
        max: 10,
        step: 1,
      },
      {
        id: 'fps',
        label: 'FPS',
        type: 'range',
        defaultValue: 24,
        min: 12,
        max: 30,
        step: 2,
      },
      {
        id: 'guidance_scale',
        label: 'Guidance Scale',
        type: 'range',
        defaultValue: 7.5,
        min: 1,
        max: 20,
        step: 0.5,
      },
    ],
  },
  {
    id: 'fal/mira-motion',
    apiModelId: 'fal-ai/mira-motion',
    provider: 'fal',
    label: 'Mira Motion',
    shortLabel: 'Mira Motion',
    description: 'Mükemmel insan hareketleri ve dudak senkronizasyonu. Karakter animasyonunda uzman.',
    priceText: '~$0.25 / video',
    supportsImageInput: true,
    supportsVideoInput: false,
    supportsAudioOutput: true,
    controls: [
      {
        id: 'duration',
        label: 'Duration (seconds)',
        type: 'range',
        defaultValue: 5,
        min: 2,
        max: 15,
        step: 1,
      },
      {
        id: 'fps',
        label: 'FPS',
        type: 'range',
        defaultValue: 24,
        min: 12,
        max: 30,
        step: 2,
      },
      {
        id: 'motion_intensity',
        label: 'Motion Intensity',
        type: 'range',
        defaultValue: 1,
        min: 0.5,
        max: 2,
        step: 0.1,
      },
    ],
  },
];

export const getModelById = (id: string) => IMAGE_MODELS.find((model) => model.id === id) ?? IMAGE_MODELS[0];

export const getDefaultAdvancedValues = (model: ModelDefinition) =>
  model.controls.reduce<Record<string, string | number | boolean>>((values, control) => {
    values[control.id] = control.defaultValue;
    return values;
  }, {});
