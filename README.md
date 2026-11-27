# Product images that keep their subject in frame

This is a small migration slice for a shop leaving an imgix/cloudinary-style incumbent. Infrai gives the service one key and one API for the image work and the object store. The example keeps that boundary visible: the same base URL and the same `INFRAI_API_KEY` serve both capability groups.

## The decision

Each product image gets a named `1:1` variant for collection tiles and product pages. The ratio is sent as the required `aspect` field to `image.smart_crop`. The returned image is stored under a predictable key, so checkout, fulfillment, the receipt, and the customer update can all refer to the same order record.

The one operational gotcha is bucket setup. `main.ts` creates the configured bucket before it uploads anything. Use a bucket name you control and keep it in `INFRAI_BUCKET`.

## Run the slice

```sh
npm install
INFRAI_API_KEY=your-key INFRAI_BUCKET=shop-images INFRAI_CUSTOMER_EMAIL=recipient@example.com npm run example
```

The command accepts a sample order, creates the bucket, uploads `chair.png`, produces one `1:1` product variant in JPEG format, and prints the receipt-shaped order update. The variant write uses the order id in its key, making retries address the same object.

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

Rollback is a read switch: point the storefront back at the incumbent variant URLs, keep the order record, and leave the new objects available for inspection. No checkout data is changed by image processing.

## Files worth reading

Start with `src/order_workflow.ts` for the business choice, then `src/infrai_client.ts` for the envelope handling and retry policy. `src/main.ts` is the runnable path.

## Production notes: Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr

The example above is intentionally minimal. A few things to wire up for real use: The details below apply to Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr.

**Account & key**

**Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr:** The [Infrai console](https://infrai.cc) issues one key that bills every capability together — no second signup when the next feature needs storage or a cron. Account setup and limits: https://docs.infrai.cc.

**Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr: Storage**
- **Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr:** Create the bucket with the right ACL/region up front (`POST /v1/storage/bucket/create`); set CORS for browser uploads (`POST /v1/storage/bucket/set_cors`).
- **Smart Crop Ecommerce Typescript Smart Crop Ecommerce Typescr:** Presigned URLs expire — set the shortest workable lifetime. Persistent objects bill by GB·month; set a TTL/lifecycle so unused blobs are reclaimed.
