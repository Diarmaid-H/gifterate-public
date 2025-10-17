// getPineconeIndex is used to check if a pinecone client exists, and if not to create one.
// It then checks if an index exists, and if not, it assigns it to the client using the pinecone index name from the .env file.
// The client is the object created by Pinecone's SDK that allows the app to communicate with pinecone's API.
// When you create the client you set up a HTTP connection to Pinecone's API.
// It's like using axios, but it uses pinecone's own library to communicate with the app.

import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
dotenv.config();

let pineconeClient = null;
let index = null;

export async function getPineconeIndex() {
  if (!pineconeClient) {
    pineconeClient = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
  }

  if (!index) {
    if (!process.env.PINECONE_INDEX_NAME) {
      throw new Error("Missing Pinecone Index Name");
    }
    index = pineconeClient.index(process.env.PINECONE_INDEX_NAME);
  }

  return index;
}


