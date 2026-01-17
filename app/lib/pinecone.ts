import { Pinecone } from '@pinecone-database/pinecone';

if (!process.env.PINECONE_API_KEY) {
  console.warn("PINECONE_API_KEY is not set. Vector operations will fail.");
}

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY || "placeholder",
});

export const indexName = process.env.PINECONE_INDEX_NAME || "mini-rag";

export default pinecone;
