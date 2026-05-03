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
];

export const getModelById = (id: string) => IMAGE_MODELS.find((model) => model.id === id) ?? IMAGE_MODELS[0];

export const getDefaultAdvancedValues = (model: ModelDefinition) =>
  model.controls.reduce<Record<string, string | number | boolean>>((values, control) => {
    values[control.id] = control.defaultValue;
    return values;
  }, {});
