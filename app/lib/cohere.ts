import { CohereClient } from 'cohere-ai';

if (!process.env.COHERE_API_KEY) {
    console.warn("COHERE_API_KEY is not set. Reranking will fail.");
}

const cohere = new CohereClient({
    token: process.env.COHERE_API_KEY || "placeholder",
});

export async function rerankDocs(query: string, documents: string[], topN: number = 3) {
    try {
        const rerank = await cohere.rerank({
            documents: documents.map(doc => ({ text: doc })),
            query: query,
            topN: topN,
            model: 'rerank-english-v3.0',
        });

        return rerank.results.map((result) => ({
            index: result.index,
            relevanceScore: result.relevanceScore,
            text: documents[result.index] // Map back to original text using index
        }));
    } catch (error) {
        console.error("Cohere Rerank Error:", error);
        // Fallback: Just return the top N docs as-is if rerank fails (graceful degradation)
        return documents.slice(0, topN).map((text, idx) => ({
            index: idx,
            relevanceScore: 1.0 - (idx * 0.1),
            text: text
        }));
    }
}
