// This is used to import the models from loadModels
// loadModels is an async function, so it returns a promise
// it awaits the promise to resolve, and gives the loaded db object
// await works here because top-level await is allowed in ES modules - it can be used in the global scope.

import { loadModels } from "./loadModels.js";

let db = null;

export async function getDb() {
    if(!db) {
        db = await loadModels();
    } 
    return db;
}
