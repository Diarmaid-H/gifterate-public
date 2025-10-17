import { getDb } from "../../models/index.js";

export async function logDeletedProduct(product) {
  const { ProductLog } = await getDb();
  await ProductLog.create({
    externalId: product.externalId,
    title: product.title,
    price: product.price,
    action: "deleted",
  });
}

export async function logUpdatedProduct(product, changes) {
  const { ProductLog } = await getDb();
  await ProductLog.create({
    externalId: product.externalId,
    title: product.title,
    price: product.price,
    action: "updated",
    changes,
  });
}




// import fs from "fs";
// import path from "path";

// /**
//  * Logs a deleted product to deleted_etsy_products.log
//  * @param {object} product - The product object from the DB
//  */
// export function logDeletedProduct(product) {
//   const logPath = path.resolve("deleted_etsy_products.log");

//   const logEntry = `
// [${new Date().toISOString()}] 
// DELETED: ${product.title} 
// externalId: ${product.externalId}
// source: ${product.source}
// `;

//   fs.appendFileSync(logPath, logEntry.trim() + "\n");
// }

// /**
//  * Logs an updated product to updated_etsy_products.log
//  * @param {object} product - The product object from the DB
//  * @param {object} changes - The fields that were updated
//  */
// export function logUpdatedProduct(product, changes) {
//   const logPath = path.resolve("updated_etsy_products.log");

//   const logEntry = `
// [${new Date().toISOString()}] 
// UPDATED: ${product.title} 
// externalId: ${product.externalId}
// source: ${product.source}
// Changes: ${JSON.stringify(changes, null, 2)}
// Link: ${product.link}
// `;

//   fs.appendFileSync(logPath, logEntry.trim() + "\n");
// }
