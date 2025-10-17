import { getDb } from "../../models/index.js";

export async function logDeletedProduct(product) {
  const { ProductLog } = await getDb();
  await ProductLog.create({
    externalId: product.externalId,
    title: product.title,
    price: product.price,
    action: "deleted",
    // no changes field needed for deletions
  });
}

export async function logUpdatedProduct(product, changes) {
  const { ProductLog } = await getDb();
  await ProductLog.create({
    externalId: product.externalId,
    title: product.title,
    price: product.price,
    action: "updated",
    changes, // JSON object of changes
  });
}

// import fs from "fs";
// import path from "path";

// export function logDeletedProduct(product) {
//   const logPath = path.resolve("deleted_ebay_products.log");
//   const logEntry = `[${new Date().toISOString()}] DELETED: ${product.title} | externalId: ${product.externalId} | source: ebay | link: ${product.link} \n`;
//   fs.appendFileSync(logPath, logEntry);
// }

// export function logUpdatedProduct(product, changes) {
//   const logPath = path.resolve("updated_ebay_products.log");
//   const logEntry = `[${new Date().toISOString()}] UPDATED: ${product.title} | externalId: ${product.externalId} | Changes: ${JSON.stringify(changes)} | source: ebay | link: ${product.link}\n`;
//   fs.appendFileSync(logPath, logEntry);
// }
