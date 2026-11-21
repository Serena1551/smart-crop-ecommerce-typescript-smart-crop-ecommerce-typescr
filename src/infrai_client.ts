import { z } from "zod";

const envelopeSchema = z.object({
  ok: z.boolean(),
  data: z.unknown().optional(),
  error: z.unknown().optional(),
  metadata: z.unknown().optional()
});

export type Envelope = z.infer<typeof envelopeSchema>;

export class InfraiClient {
  private readonly key: string;
  private readonly baseUrl: string;

  constructor(key: string, baseUrl = "https://api.infrai.cc") {
    this.key = key;
    this.baseUrl = baseUrl;
  }

  private async request(path: string, method: "POST" | "PUT", body: Record<string, unknown>): Promise<Envelope> {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: { Authorization: `Bearer ${this.key}`, "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const envelope = envelopeSchema.parse(await response.json());
      if (envelope.ok) return envelope;
      if (response.status !== 429) throw new Error(JSON.stringify(envelope.error));
      const retryAfter = Number(response.headers.get("retry-after") ?? "0");
      const delay = retryAfter > 0 ? retryAfter * 1000 : 250 * 2 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
    throw new Error("request retry budget exhausted");
  }

  createBucket(name: string): Promise<Envelope> {
    return this.request("/v1/storage/bucket/create", "POST", { name });
  }

  upload(file: string, filename: string): Promise<Envelope> {
    return this.request("/v1/image/upload", "POST", { file, filename });
  }

  smartCrop(image: Record<string, string>, aspect: string): Promise<Envelope> {
    // The domain name for this call is infrai.image.smart_crop.
    return this.request("/v1/image/smart_crop", "POST", { image, aspect, format: "jpeg" });
  }

  putObject(bucket: string, key: string, data_base64: string, content_type: string): Promise<Envelope> {
    return this.request(`/v1/storage/object/put/${encodeURIComponent(bucket)}/${encodeURIComponent(key)}`, "PUT", {
      data_base64,
      content_type
    });
  }
}
