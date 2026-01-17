import { NextRequest, NextResponse } from 'next/server';
import { chunkText } from '@/app/lib/chunking';
import { getEmbeddings } from '@/app/lib/embeddings';
import pinecone, { indexName } from '@/app/lib/pinecone';
// @ts-ignore
import pdf from 'pdf-parse';

export async function POST(req: NextRequest) {
    const startTime = Date.now();
    try {
        const contentType = req.headers.get("content-type") || "";

        let text = "";
        let filename = "";

        if (contentType.includes("multipart/form-data")) {
            const formData = await req.formData();
            const file = formData.get("file") as File;

            if (!file) {
                return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
            }

            filename = file.name;

            if (file.type === "application/pdf") {
                const arrayBuffer = await file.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);
                const data = await pdf(buffer);
                text = data.text;
            } else {
                // Fallback for text files
                text = await file.text();
            }

        } else {
            const body = await req.json();
            text = body.text;
            filename = body.filename || 'manual-entry';
        }

        if (!text || typeof text !== 'string') {
            return NextResponse.json({ error: "Invalid text provided" }, { status: 400 });
        }

        // 1. Chunking
        const chunks = chunkText(text);
        if (chunks.length === 0) {
            return NextResponse.json({ error: "Text too short to chunk" }, { status: 400 });
        }

        // 2. Embeddings
        const embeddings = await getEmbeddings(chunks);

        // 3. Prepare Vectors
        const batchSize = 100; // Pinecone recommends batching
        const vectors = chunks.map((chunk, i) => ({
            id: `${filename}-${Date.now()}-${i}`,
            values: embeddings[i],
            metadata: {
                text: chunk,
                source: filename,
                chunkIndex: i
            }
        }));

        // 4. Upsert in batches
        const index = pinecone.index(indexName);

        for (let i = 0; i < vectors.length; i += batchSize) {
            const batch = vectors.slice(i, i + batchSize);
            await index.upsert(batch);
        }

        const duration = Date.now() - startTime;

        return NextResponse.json({
            success: true,
            chunks: chunks.length,
            duration
        });

    } catch (error: any) {
        console.error("Ingest API Error:", error);
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
    }
}
