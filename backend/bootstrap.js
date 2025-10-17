// bootstrap.js

// bootstrap.js ensures the environment variables from .env are loaded before anything else in the app starts.
// Without bootstrap.js, if the server was imported first, the references to process.env variables might not be known/undefined
// at the time the server was launched, so by using boostrap.js, we ensure these variables are always available.

import dotenv from "dotenv";
dotenv.config(); // Load .env before anything else

import("./server.js"); // Now safely import the app