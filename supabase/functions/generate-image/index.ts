import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Max-Age": "86400",
};

type ReplicatePrediction = {
  id?: string;
  status?: string;
  output?: unknown;
  error?: unknown;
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
    const firstUrl = output.find((item) => typeof item === "string");
    return typeof firstUrl === "string" ? firstUrl : null;
  }

  if (output && typeof output === "object") {
    const record = output as Record<string, unknown>;
    const candidate = record.url ?? record.image ?? record.output;
    return typeof candidate === "string" ? candidate : null;
  }

  return null;
};

const normalizePrediction = (prediction: ReplicatePrediction) => ({
  id: prediction.id ?? "",
  status: prediction.status ?? "failed",
  outputUrl: extractOutputUrl(prediction.output),
  error: typeof prediction.error === "string" ? prediction.error : null,
  raw: prediction,
});

const qualityToResolution = (quality: unknown) => {
  if (quality === "draft") return "1K";
  if (quality === "ultra") return "4K";
  return "2K";
};

const fetchReplicate = async (url: string, init: RequestInit) => {
  const response = await fetch(url, init);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = typeof payload?.detail === "string" ? payload.detail : response.statusText;
    throw new Error(`Replicate API hatasi (${response.status}): ${detail}`);
  }

  return payload as ReplicatePrediction;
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
    const token = Deno.env.get("REPLICATE_API_TOKEN");
    if (!token) {
      throw new Error("REPLICATE_API_TOKEN Supabase secret olarak tanimli degil.");
    }

    const body = await req.json();
    const { action, prompt, input_image, aspect_ratio, prediction_id, quality } = body;

    if (action === "check") {
      if (!prediction_id || typeof prediction_id !== "string") {
        throw new Error("prediction_id zorunludur.");
      }

      const prediction = await fetchReplicate(`https://api.replicate.com/v1/predictions/${prediction_id}`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      return jsonResponse(normalizePrediction(prediction));
    }

    if (action !== "create") {
      throw new Error("Gecersiz action. create veya check kullanin.");
    }

    if (!prompt || typeof prompt !== "string") {
      throw new Error("prompt zorunludur.");
    }

    const input: Record<string, unknown> = {
      prompt,
      aspect_ratio: typeof aspect_ratio === "string" ? aspect_ratio : "match_input_image",
      resolution: qualityToResolution(quality),
      output_format: "jpg",
      safety_filter_level: "block_only_high",
    };

    if (input_image && typeof input_image === "string") {
      input.image_input = [input_image];
    }

    const prediction = await fetchReplicate("https://api.replicate.com/v1/models/google/nano-banana-pro/predictions", {
      method: "POST",
      headers: {
        Authorization: `Token ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ input }),
    });

    return jsonResponse(normalizePrediction(prediction));
  } catch (error) {
    return jsonResponse({
      id: "",
      status: "failed",
      outputUrl: null,
      error: errorMessage(error),
    });
  }
});
