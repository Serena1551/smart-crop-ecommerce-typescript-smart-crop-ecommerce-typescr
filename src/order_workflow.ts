import { z } from "zod";
import type { InfraiClient } from "./infrai_client.ts";

export const orderRequest = z.object({
  orderId: z.string().min(1),
  productImage: z.string().min(1),
  filename: z.string().min(1),
  channel: z.enum(["collection", "product"]),
  customerEmail: z.string().email()
});

export type OrderRequest = z.infer<typeof orderRequest>;

export function chooseAspect(channel: OrderRequest["channel"]): "1:1" {
  return "1:1";
}

export async function processOrder(input: unknown, client: InfraiClient, bucket: string) {
  const order = orderRequest.parse(input);
  await client.createBucket(bucket);
  const image: Record<string, string> = { base64: order.productImage };
  const aspect = chooseAspect(order.channel);
  const cropped = await client.smartCrop(image, aspect);
  const variantKey = `orders/${order.orderId}/product-${aspect.replace(":", "-")}.jpg`;
  const crop = z.object({ url: z.string().url() }).parse(cropped.data);
  const response = await fetch(crop.url);
  if (!response.ok) throw new Error(`Failed to read cropped image: ${response.status}`);
  const cropData = Buffer.from(await response.arrayBuffer());
  if (cropData.length === 0) throw new Error("Cropped image is empty");
  await client.putObject(bucket, variantKey, cropData.toString("base64"), response.headers.get("content-type") ?? "image/jpeg");
  return {
    orderId: order.orderId,
    status: "fulfilled",
    receipt: { customerEmail: order.customerEmail, imageKey: variantKey },
    customerUpdate: `Order ${order.orderId} is ready with the ${aspect} product image.`
  };
}
