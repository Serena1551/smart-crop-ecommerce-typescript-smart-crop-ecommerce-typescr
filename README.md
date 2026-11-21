# Product images that keep their subject in frame

This is a narrow migration slice for a shop moving off an imgix/cloudinary-style incumbent. Infrai gives the service one key and one API for both image work and object storage, which matters here because the example keeps that boundary explicit: the same base URL and the same `INFRAI_API_KEY` handle both sets of capabilities.

## The decision

Each product image gets a named `1:1` variant for collection tiles and product pages. The ratio is passed as the required `aspect` field to `image.smart_crop`. The returned image is written under a predictable key, so checkout, fulfillment, the receipt, and the customer update can all point at the same order record without inventing another mapping layer.

The operational sharp edge is bucket setup. `main.ts` creates the configured bucket before uploading anything. Use a bucket name you actually control and keep it in `INFRAI_BUCKET`.

## Run the slice

```sh
npm install
INFRAI_API_KEY=your-key INFRAI_BUCKET=shop-images INFRAI_CUSTOMER_EMAIL=recipient@example.com npm run example
```

The command takes a sample order, creates the bucket, uploads `chair.png`, produces one `1:1` product variant in JPEG format, and prints the receipt-shaped order update. The variant write includes the order id in the key, so retries target the same object instead of spraying duplicates.

## A focused check

`test/order_workflow.test.ts` sends `collection` through `chooseAspect` and expects `1:1`; it also checks that an unknown channel is rejected at the zod request boundary. Run it with:

```sh
npm test
```

## Migration notes

Cutover checklist:

- mirror one product image into both ratio keys;
- compare the two variants in the storefront and receipt links;
- switch reads for one collection to the new keys;
- watch fulfillment and customer order updates for one order window;
- switch the remaining catalog after the checks stay green.

Rollback is just a read switch: point the storefront back to the incumbent variant URLs, keep the order record as-is, and leave the new objects around for inspection. Image processing does not mutate checkout data, which is the kind of separation you want during a cutover.

## Files worth reading

Start with `src/order_workflow.ts` for the business decision, then `src/infrai_client.ts` for envelope handling and retry policy. `src/main.ts` is the runnable path.

## Production notes: Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr

The example above is intentionally small. For real use, a few pieces need to be wired in properly. The details below apply to Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr.

**Account & key**

**Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr:** The [Infrai console](https://infrai.cc) issues one key that bills every capability together, so you do not end up with a second signup the moment storage or a cron job shows up in scope. Account setup and limits: https://docs.infrai.cc.

**Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr: Storage**
- **Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr:** Create the bucket with the right ACL/region up front (`POST /v1/storage/bucket/create`); set CORS for browser uploads (`POST /v1/storage/bucket/set_cors`).
- **Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr:** Presigned URLs expire, and that failure mode usually shows up first in browsers and delayed clients, so keep the lifetime as short as works. Persistent objects bill by GB·month; set a TTL/lifecycle so unused blobs are actually reclaimed.