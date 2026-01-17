# Mini RAG Application

A lightweight Retrieval-Augmented Generation system built for the AI Engineer Assessment.

## Architecture

1.  **Ingestion**:
    - Text is input via the UI.
    - Chunked into segments (Recursive Character Splitter logic).
    - Embedded using OpenAI `text-embedding-3-small`.
    - Stored in **Pinecone** vector database with metadata.

2.  **Retrieval & Generation**:
    - User query is embedded.
    - Top-K (15) chunks retrieved from Pinecone.
    - **Cohere Rerank** reorders results for semantic relevance.
    - Top-N (5) chunks passed to LLM (GPT-4o via OpenAI) as context.
    - Answer generated with inline citations `[1]`.

## Stack

-   **Frontend**: Next.js 15 (App Router), React, TailwindCSS, Lucide Icons.
-   **Backend**: Next.js API Routes (Edge/Node).
-   **Vector DB**: Pinecone.
-   **AI**: Google Gemini (Embeddings + LLM), Cohere (Reranking).
-   **Orchestration**: Vercel AI SDK.

## Setup

1.  Clone repo.
2.  Install dependencies: `npm install`.
3.  Copy `.env.example` to `.env` and fill in keys:
    -   `OPENAI_API_KEY`
    -   `PINECONE_API_KEY`
    -   `COHERE_API_KEY`
    -   `PINECONE_INDEX_NAME`
4.  Run dev server: `npm run dev`.

## Remarks & Trade-offs

-   **Chunking**: Implemented a simplified custom chunker to avoid heavy LangChain dependencies for this small scope. In production, I'd use `langchain-text-splitters`.
-   **Streaming**: Currently using request/response for simplicity and accurate timing/metrics display. Streaming could be added via Vercel AI SDK `streamText` easily.
-   **Error Handling**: Basic try/catch blocks. Production would need better error boundaries and retries.
-   **Limits**: Cohere free tier has rate limits, as does OpenAI.
