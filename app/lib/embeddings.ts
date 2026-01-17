import { google } from '@ai-sdk/google';
import { embed, embedMany } from 'ai';

// Using text-embedding-004 which is optimized for RAG
export const embeddingModel = google.textEmbeddingModel('text-embedding-004');

export async function getEmbedding(text: string) {
    try {
        const { embedding } = await embed({
            model: embeddingModel,
            value: text,
        });
        return embedding;
    } catch (error) {
        console.error("Error generating embedding:", error);
        throw error;
    }
}

export async function getEmbeddings(texts: string[]) {
    try {
        const { embeddings } = await embedMany({
            model: embeddingModel,
            values: texts,
        });
        return embeddings;
    } catch (error) {
        console.error("Error generating embeddings:", error);
        throw error;
    }
}
