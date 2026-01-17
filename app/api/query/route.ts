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

        // 5. LLM Generation (Abstractive)
        const t3 = Date.now();
        const prompt = `
You are an expert synthesizer and AI assistant.
Your goal is to provide a comprehensive, ABSTRACTIVE answer to the user's question based on the provided context.

Instructions:
1. Synthesize the information from multiple sources into a coherent narrative.
2. Avoid literal word-for-word extraction; instead, paraphrase and summarize the key points.
3. If the sources contain conflicting information, acknowledge the different perspectives.
4. Maintain a professional and helpful tone.
5. Provide inline citations using [1], [2], etc., corresponding to the source indices provided.
6. If the answer cannot be determined from the context, clearly state that the information is missing.

Context:
${contextMap}

User Question: ${query}

Synthesized Abstractive Answer:
        `.trim();

        const { text: answer, usage } = await generateText({
            model: google('gemini-2.5-flash'),
            prompt: prompt,
            temperature: 0.7, // Slightly higher for better abstractive synthesis
        });
        timings['llm'] = Date.now() - t3;
        timings['total'] = Date.now() - startTime;

        // Rough cost estimation for Gemini 1.5 Flash (approx: $0.075/1M input, $0.30/1M output)
        const inputCost = ((usage as any).promptTokens / 1_000_000) * 0.075;
        const outputCost = ((usage as any).completionTokens / 1_000_000) * 0.30;
        const totalCost = inputCost + outputCost;

        return NextResponse.json({
            answer,
            sources,
            timings,
            usage,
            estimatedCost: totalCost.toFixed(6)
        });

    } catch (error: any) {
        console.error("Query API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
