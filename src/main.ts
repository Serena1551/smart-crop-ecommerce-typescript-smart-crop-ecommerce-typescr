import { InfraiClient } from "./infrai_client.ts";
import { processOrder } from "./order_workflow.ts";

const key = process.env.INFRAI_API_KEY;
const bucket = process.env.INFRAI_BUCKET;
const customerEmail = process.env.INFRAI_CUSTOMER_EMAIL;
if (!key || !bucket || !customerEmail) {
  throw new Error("Set INFRAI_API_KEY, INFRAI_BUCKET, and INFRAI_CUSTOMER_EMAIL");
}

const client = new InfraiClient(key);
const result = await processOrder({
  orderId: "order-1042",
  productImage: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  filename: "chair.png",
  channel: "product",
  customerEmail
}, client, bucket);
console.log(JSON.stringify(result, null, 2));
