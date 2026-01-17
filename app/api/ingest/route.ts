import { NextRequest, NextResponse } from 'next/server';
import { chunkText } from '@/app/lib/chunking';
import { getEmbeddings } from '@/app/lib/embeddings';
import pinecone, { indexName } from '@/app/lib/pinecone';
// @ts-ignore
// @ts-ignore
import pdf from 'pdf-parse';


export async function POST(req: NextRequest) {
    const startTime = Date.now();
    console.log("Ingest request received");

    try {
        const contentType = req.headers.get("content-type") || "";
        let text = "";
        let filename = "";

        if (contentType.includes("multipart/form-data")) {
            console.log("Processing multipart/form-data");
            const formData = await req.formData();
            const file = formData.get("file") as File;

            if (!file) {
                console.error("No file found in form data");
                return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
            }

            filename = file.name;
            console.log(`Received file: ${filename}, type: ${file.type}, size: ${file.size}`);

            if (file.type === "application/pdf") {
                console.log("Parsing PDF with pdf-parse...");
                try {
                    const arrayBuffer = await file.arrayBuffer();
                    const buffer = Buffer.from(arrayBuffer);
                    const data = await pdf(buffer);
                    text = data.text;
                    console.log("PDF parsed successfully. Text length:", text.length);
                } catch (pdfError: any) {
                    console.error("PDF Parsing Error:", pdfError);
                    return NextResponse.json({ error: `Failed to parse PDF: ${pdfError.message}` }, { status: 500 });
                }
            } else {
                console.log("Reading text file...");
                text = await file.text();
            }

        } else {
            console.log("Processing JSON body");
            const body = await req.json();
            text = body.text;
            filename = body.filename || 'manual-entry';
        }

        if (!text || typeof text !== 'string') {
            console.error("Invalid text content");
            return NextResponse.json({ error: "Invalid text provided" }, { status: 400 });
        }

        // 1. Chunking
        console.log(`Chunking text... (Length: ${text.length})`);
        const chunks = chunkText(text);
        console.log(`Created ${chunks.length} chunks.`);

        if (chunks.length === 0) {
            return NextResponse.json({ error: "Text too short to chunk" }, { status: 400 });
        }

        // 2. Embeddings
        console.log("Generating embeddings...");
        let embeddings;
        try {
            embeddings = await getEmbeddings(chunks);
            console.log(`Generated ${embeddings.length} embeddings.`);
        } catch (embedError: any) {
            console.error("Embedding Generation Error:", embedError);
            return NextResponse.json({ error: `Failed to generate embeddings: ${embedError.message}` }, { status: 500 });
        }

        // 3. Prepare Vectors
        const batchSize = 100;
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
        console.log(`Upserting ${vectors.length} vectors to Pinecone index '${indexName}'...`);
        try {
            const index = pinecone.index(indexName);

            for (let i = 0; i < vectors.length; i += batchSize) {
                const batch = vectors.slice(i, i + batchSize);
                await index.upsert(batch);
                console.log(`Upserted batch ${i / batchSize + 1}`);
            }
        } catch (pineconeError: any) {
            console.error("Pinecone Upsert Error:", pineconeError);
            return NextResponse.json({ error: `Failed to upsert to Pinecone: ${pineconeError.message}` }, { status: 500 });
        }

        const duration = Date.now() - startTime;
        console.log(`Ingestion complete in ${duration}ms`);

        return NextResponse.json({
            success: true,
            chunks: chunks.length,
            duration
        });

    } catch (error: any) {
        console.error("Ingest API General Error:", error);
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
    }
}
