import assert from "node:assert/strict";
import test from "node:test";
import { chooseAspect, orderRequest, processOrder } from "../src/order_workflow.ts";
import { InfraiClient } from "../src/infrai_client.ts";

test("collection orders choose a square crop", () => {
  assert.equal(chooseAspect("collection"), "1:1");
  assert.equal(chooseAspect("product"), "1:1");
});

test("the order boundary rejects an unknown channel", () => {
  const result = orderRequest.safeParse({
    orderId: "order-1",
    productImage: "data:image/jpeg;base64,",
    filename: "chair.jpg",
    channel: "social",
    customerEmail: "buyer@example.com"
  });
  assert.equal(result.success, false);
});

test("stores the bytes returned by the crop URL and rejects missing output", async () => {
  const client = new InfraiClient("test-key");
  client.createBucket = async () => ({ ok: true });
  client.smartCrop = async () => ({ ok: true, data: { url: "data:image/png;base64,AQID" } });
  const writes: unknown[][] = [];
  client.putObject = async (...args) => {
    writes.push(args);
    return { ok: true };
  };
  const input = {
    orderId: "order-1", productImage: "sample", filename: "chair.png",
    channel: "product", customerEmail: "buyer@example.com"
  };
  await processOrder(input, client, "test-bucket");
  assert.deepEqual(writes, [["test-bucket", "orders/order-1/product-1-1.jpg", "AQID", "image/png"]]);
  client.smartCrop = async () => ({ ok: true, data: {} });
  await assert.rejects(processOrder(input, client, "test-bucket"));
  assert.equal(writes.length, 1);
});
