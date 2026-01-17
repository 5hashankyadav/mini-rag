import { NextRequest, NextResponse } from 'next/server';
import { getEmbedding } from '@/app/lib/embeddings';
import pinecone, { indexName } from '@/app/lib/pinecone';
import { rerankDocs } from '@/app/lib/cohere';
import { generateText } from 'ai';
import { google } from '@ai-sdk/google';

export async function POST(req: NextRequest) {
    const startTime = Date.now();
    try {
        const { query } = await req.json();

        if (!query) return NextResponse.json({ error: "No query provided" }, { status: 400 });

        const timings: Record<string, number> = {};

        // 1. Embedding
        const t0 = Date.now();
        const queryEmbedding = await getEmbedding(query);
        timings['embedding'] = Date.now() - t0;

        // 2. Retrieval (Pinecone)
        const t1 = Date.now();
        const index = pinecone.index(indexName);
        const queryResponse = await index.query({
            vector: queryEmbedding,
            topK: 15,
            includeMetadata: true,
        });
        timings['retrieval'] = Date.now() - t1;

        // Extract text from matches
        const rawDocs = queryResponse.matches
            .filter(match => match.metadata && match.metadata.text)
            .map(match => match.metadata!.text as string);

        if (rawDocs.length === 0) {
            return NextResponse.json({
                answer: "I couldn't find any relevant information in the knowledge base.",
                sources: [],
                timings
            });
        }

        // 3. Reranking (Cohere)
        const t2 = Date.now();
        const rerankedResults = await rerankDocs(query, rawDocs, 5); // Top 5
        timings['rerank'] = Date.now() - t2;

        // Create Context String
        const contextMap = rerankedResults.map((res, i) => {
            return `[${i + 1}] ${res.text}`;
        }).join("\n\n");

        // 4. Updates Sources list for frontend
        const sources = rerankedResults.map(res => res.text);

        // 5. LLM Generation
        const t3 = Date.now();
        const prompt = `
You are a precise and helpful AI assistant.
Answer the user's question using ONLY the context provided below.
If the answer is not in the context, state that you do not know.
Cite your sources with [1], [2], etc. inline, corresponding to the provided context chunks.

Context:
${contextMap}

User Question: ${query}

Answer:
        `.trim();

        const { text: answer } = await generateText({
            model: google('gemini-1.5-flash'), // Optimized for speed/cost
            prompt: prompt,
        });
        timings['llm'] = Date.now() - t3;
        timings['total'] = Date.now() - startTime;

        return NextResponse.json({
            answer,
            sources,
            timings
        });

    } catch (error: any) {
        console.error("Query API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
