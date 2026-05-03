import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Max-Age": "86400",
};

type Provider = "replicate" | "fal";

type ImagePrediction = {
  id: string;
  status: "starting" | "processing" | "succeeded" | "failed" | "canceled";
  outputUrl: string | null;
  error: string | null;
  raw?: unknown;
};

type ModelConfig = {
  provider: Provider;
  apiModelId: string;
};

const MODELS: Record<string, ModelConfig> = {
  "google/nano-banana-pro": { provider: "replicate", apiModelId: "google/nano-banana-pro" },
  "google/nano-banana": { provider: "replicate", apiModelId: "google/nano-banana" },
  "bytedance/seedream-4.5": { provider: "replicate", apiModelId: "bytedance/seedream-4.5" },
  "qwen/qwen-image-edit-plus": { provider: "replicate", apiModelId: "qwen/qwen-image-edit-plus" },
  "black-forest-labs/flux-kontext-pro": { provider: "replicate", apiModelId: "black-forest-labs/flux-kontext-pro" },
  "fal/flux-schnell": { provider: "fal", apiModelId: "fal-ai/flux/schnell" },
  "fal/flux-dev": { provider: "fal", apiModelId: "fal-ai/flux/dev" },
  "fal/ideogram-v3": { provider: "fal", apiModelId: "fal-ai/ideogram/v3" },
};

const jsonResponse = (body: unknown, status = 200) => {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
};

const errorMessage = (error: unknown) => {
  return error instanceof Error ? error.message : String(error);
};

const extractOutputUrl = (output: unknown): string | null => {
  if (typeof output === "string") return output;

  if (Array.isArray(output)) {
    for (const item of output) {
      const url = extractOutputUrl(item);
      if (url) return url;
    }
  }

  if (output && typeof output === "object") {
    const record = output as Record<string, unknown>;
    const direct = record.url ?? record.uri ?? record.href ?? record.image ?? record.output;
    if (typeof direct === "string") return direct;
    if (Array.isArray(record.images)) return extractOutputUrl(record.images);
    if (record.image && typeof record.image === "object") return extractOutputUrl(record.image);
  }

  return null;
};

const normalizeReplicatePrediction = (prediction: Record<string, unknown>): ImagePrediction => ({
  id: typeof prediction.id === "string" ? prediction.id : "",
  status: normalizeStatus(prediction.status),
  outputUrl: extractOutputUrl(prediction.output),
  error: typeof prediction.error === "string" ? prediction.error : null,
  raw: prediction,
});

const normalizeStatus = (status: unknown): ImagePrediction["status"] => {
  if (status === "succeeded" || status === "failed" || status === "canceled") return status;
  if (status === "COMPLETED") return "succeeded";
  if (status === "FAILED") return "failed";
  if (status === "CANCELED") return "canceled";
  if (status === "starting") return "starting";
  return "processing";
};

const qualityToResolution = (quality: unknown) => {
  if (quality === "draft") return "1K";
  if (quality === "ultra") return "4K";
  return "2K";
};

const sizeToFalImageSize = (size: unknown, aspectRatio: unknown) => {
  const base = size === "4K" ? 1536 : size === "2K" ? 1344 : 1024;
  const ratio = typeof aspectRatio === "string" ? aspectRatio : "1:1";
  const [rw, rh] = ratio.split(":").map((part) => Number(part));
  if (!rw || !rh) return { width: base, height: base };

  const area = base * base;
  const width = Math.round(Math.sqrt(area * (rw / rh)) / 32) * 32;
  const height = Math.round(Math.sqrt(area * (rh / rw)) / 32) * 32;
  return {
    width: Math.max(256, Math.min(1536, width)),
    height: Math.max(256, Math.min(1536, height)),
  };
};

const fetchJson = async (url: string, init: RequestInit, label: string) => {
  const response = await fetch(url, init);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const record = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
    const detail = record.detail ?? record.message ?? record.error ?? response.statusText;
    throw new Error(`${label} API hatasi (${response.status}): ${String(detail)}`);
  }

  return payload as Record<string, unknown>;
};

const buildReplicateInput = (params: {
  modelId: string;
  prompt: string;
  inputImage?: string;
  aspectRatio?: string;
  quality?: unknown;
  advanced: Record<string, unknown>;
}) => {
  const { modelId, prompt, inputImage, aspectRatio, quality, advanced } = params;
  const input: Record<string, unknown> = { prompt };

  if (modelId === "google/nano-banana-pro") {
    input.aspect_ratio = aspectRatio || "match_input_image";
    input.resolution = advanced.resolution || qualityToResolution(quality);
    input.output_format = "jpg";
    input.safety_filter_level = "block_only_high";
    if (inputImage) input.image_input = [inputImage];
    return input;
  }

  if (modelId === "google/nano-banana") {
    input.aspect_ratio = inputImage ? "match_input_image" : aspectRatio || "1:1";
    if (inputImage) input.image_input = [inputImage];
    return input;
  }

  if (modelId === "bytedance/seedream-4.5") {
    input.size = advanced.size || qualityToResolution(quality);
    input.aspect_ratio = inputImage ? "match_input_image" : aspectRatio || "1:1";
    if (inputImage) input.image_input = [inputImage];
    return input;
  }

  if (modelId === "qwen/qwen-image-edit-plus") {
    input.quality = Number(advanced.quality ?? 95);
    input.disable_safety_checker = Boolean(advanced.disable_safety_checker);
    if (inputImage) input.image_input = [inputImage];
    return input;
  }

  if (modelId === "black-forest-labs/flux-kontext-pro") {
    input.aspect_ratio = inputImage ? "match_input_image" : aspectRatio || "1:1";
    input.prompt_upsampling = Boolean(advanced.prompt_upsampling);
    if (inputImage) input.input_image = inputImage;
    return input;
  }

  if (inputImage) input.image_input = [inputImage];
  input.aspect_ratio = aspectRatio || "1:1";
  return input;
};

const buildFalInput = (params: {
  modelId: string;
  prompt: string;
  aspectRatio?: string;
  advanced: Record<string, unknown>;
}) => {
  const { modelId, prompt, aspectRatio, advanced } = params;
  const input: Record<string, unknown> = {
    prompt,
    image_size: sizeToFalImageSize(advanced.size, aspectRatio),
    enable_safety_checker: false,
  };

  if (modelId === "fal/flux-schnell") {
    input.num_inference_steps = Number(advanced.num_inference_steps ?? 4);
  }

  if (modelId === "fal/flux-dev") {
    input.num_inference_steps = Number(advanced.num_inference_steps ?? 28);
    input.guidance_scale = Number(advanced.guidance_scale ?? 3.5);
  }

  return input;
};

const falPredictionId = (modelId: string, requestId: string) =>
  `fal|${encodeURIComponent(modelId)}|${encodeURIComponent(requestId)}`;

const parseFalPredictionId = (predictionId: string) => {
  const [provider, encodedModelId, encodedRequestId] = predictionId.split("|");
  if (provider !== "fal" || !encodedModelId || !encodedRequestId) return null;
  return {
    modelId: decodeURIComponent(encodedModelId),
    requestId: decodeURIComponent(encodedRequestId),
  };
};

const createReplicatePrediction = async (token: string, modelId: string, input: Record<string, unknown>) => {
  const prediction = await fetchJson(`https://api.replicate.com/v1/models/${modelId}/predictions`, {
    method: "POST",
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ input }),
  }, "Replicate");

  return normalizeReplicatePrediction(prediction);
};

const checkReplicatePrediction = async (token: string, predictionId: string) => {
  const prediction = await fetchJson(`https://api.replicate.com/v1/predictions/${predictionId}`, {
    headers: {
      Authorization: `Token ${token}`,
    },
  }, "Replicate");

  return normalizeReplicatePrediction(prediction);
};

const createFalPrediction = async (token: string, modelId: string, input: Record<string, unknown>) => {
  const submitted = await fetchJson(`https://queue.fal.run/${modelId}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  }, "fal.ai");

  const requestId = submitted.request_id;
  if (typeof requestId !== "string") throw new Error("fal.ai request_id dondurmedi.");

  return {
    id: falPredictionId(modelId, requestId),
    status: "processing",
    outputUrl: null,
    error: null,
    raw: submitted,
  } satisfies ImagePrediction;
};

const checkFalPrediction = async (token: string, predictionId: string) => {
  const parsed = parseFalPredictionId(predictionId);
  if (!parsed) throw new Error("Gecersiz fal.ai prediction id.");

  const statusPayload = await fetchJson(`https://queue.fal.run/${parsed.modelId}/requests/${parsed.requestId}/status`, {
    headers: {
      Authorization: `Key ${token}`,
    },
  }, "fal.ai");

  const status = normalizeStatus(statusPayload.status);
  if (status === "failed" || status === "canceled") {
    return {
      id: predictionId,
      status,
      outputUrl: null,
      error: typeof statusPayload.error === "string" ? statusPayload.error : "fal.ai generation failed.",
      raw: statusPayload,
    } satisfies ImagePrediction;
  }

  if (status !== "succeeded") {
    return {
      id: predictionId,
      status,
      outputUrl: null,
      error: null,
      raw: statusPayload,
    } satisfies ImagePrediction;
  }

  const result = await fetchJson(`https://queue.fal.run/${parsed.modelId}/requests/${parsed.requestId}`, {
    headers: {
      Authorization: `Key ${token}`,
    },
  }, "fal.ai");

  return {
    id: predictionId,
    status: "succeeded",
    outputUrl: extractOutputUrl(result),
    error: null,
    raw: result,
  } satisfies ImagePrediction;
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({
      id: "",
      status: "failed",
      outputUrl: null,
      error: "Only POST requests are supported.",
    });
  }

  try {
    const body = await req.json();
    const {
      action,
      prompt,
      input_image,
      aspect_ratio,
      prediction_id,
      quality,
      model_id,
      advanced = {},
    } = body;

    if (action === "check") {
      if (!prediction_id || typeof prediction_id !== "string") {
        throw new Error("prediction_id zorunludur.");
      }

      const falId = parseFalPredictionId(prediction_id);
      if (falId) {
        const token = Deno.env.get("FAL_API_KEY");
        if (!token) throw new Error("FAL_API_KEY Supabase secret olarak tanimli degil.");
        return jsonResponse(await checkFalPrediction(token, prediction_id));
      }

      const token = Deno.env.get("REPLICATE_API_TOKEN");
      if (!token) throw new Error("REPLICATE_API_TOKEN Supabase secret olarak tanimli degil.");
      return jsonResponse(await checkReplicatePrediction(token, prediction_id));
    }

    if (action !== "create") {
      throw new Error("Gecersiz action. create veya check kullanin.");
    }

    if (!prompt || typeof prompt !== "string") {
      throw new Error("prompt zorunludur.");
    }

    const requestedModelId = typeof model_id === "string" ? model_id : "google/nano-banana-pro";
    const model = MODELS[requestedModelId];
    if (!model) throw new Error(`Desteklenmeyen model: ${requestedModelId}`);

    const advancedValues = advanced && typeof advanced === "object" ? advanced as Record<string, unknown> : {};
    const inputImage = typeof input_image === "string" ? input_image : undefined;
    const aspectRatio = typeof aspect_ratio === "string" ? aspect_ratio : "1:1";

    if (model.provider === "fal") {
      const token = Deno.env.get("FAL_API_KEY");
      if (!token) throw new Error("FAL_API_KEY Supabase secret olarak tanimli degil.");

      const input = buildFalInput({
        modelId: requestedModelId,
        prompt,
        aspectRatio,
        advanced: advancedValues,
      });

      return jsonResponse(await createFalPrediction(token, model.apiModelId, input));
    }

    const token = Deno.env.get("REPLICATE_API_TOKEN");
    if (!token) throw new Error("REPLICATE_API_TOKEN Supabase secret olarak tanimli degil.");

    const input = buildReplicateInput({
      modelId: requestedModelId,
      prompt,
      inputImage,
      aspectRatio,
      quality,
      advanced: advancedValues,
    });

    return jsonResponse(await createReplicatePrediction(token, model.apiModelId, input));
  } catch (error) {
    return jsonResponse({
      id: "",
      status: "failed",
      outputUrl: null,
      error: errorMessage(error),
    });
  }
});
