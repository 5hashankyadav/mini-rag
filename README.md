# Mini RAG Application

A lightweight Retrieval-Augmented Generation system built for the AI Engineer Assessment (Track B).

## Candidate Info

-   **Name**: [Your Name]
-   **Resume**: [Link to your resume]
-   **Email**: [Your Email]

## Architecture

1.  **Ingestion**:
    - Text/PDF is input via the UI.
    - Chunked into segments (Custom Sliding Window: ~4000 chars/~1000 tokens, 400 char overlap).
    - Embedded using Google `text-embedding-004` (768d).
    - Stored in **Pinecone** vector database with metadata (`source`, `chunkIndex`, `text`).

2.  **Retrieval & Generation**:
    - User query is embedded (Google `text-embedding-004`).
    - Top-K (15) chunks retrieved from Pinecone.
    - **Cohere Rerank** (`rerank-english-v3.0`) reorders results for semantic relevance.
    - Top-N (5) chunks passed to LLM (Google **Gemini 1.5 Flash**) as context.
    - Answer generated with inline citations `[1]`, `[2]` mapped to sources.

## Stack

-   **Frontend**: Next.js 16 (App Router), React 19, TailwindCSS v4, Lucide Icons.
-   **Backend**: Next.js API Routes.
-   **Vector DB**: Pinecone (Serverless).
-   **AI**: Google Gemini 2.5 Flash (Embeddings + LLM), Cohere (Reranking).
-   **Orchestration**: Vercel AI SDK.

## Setup

1.  **Clone the repository**.
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Configure Environment Variables**:
    Create a `.env` file in the root (refer to `.env.example`):
    - **Google Gemini API**: Get a key from [Google AI Studio](https://aistudio.google.com/).
    - **Pinecone**: Create an index in [Pinecone Console](https://app.pinecone.io/) with **768 dimensions** and **Cosine** metric.
    - **Cohere**: Get a "Trial" API key from [Cohere Dashboard](https://dashboard.cohere.com/) for reranking.
4.  **Run the application**:
    ```bash
    npm run dev
    ```

## Data Schema & Config (Track B Requirements)

-   **Index Config**: Pinecone Serverless (or Starter), Dimension: **768**, Metric: **Cosine**.
-   **Chunking Strategy**:
    -   Size: ~4000 characters (approx. 800-1000 tokens).
    -   Overlap: 400 characters (10%).
    -   Logic: Split by double newline -> newline -> period -> space.
-   **Reranker**: Cohere `rerank-english-v3.0`, Top-N: 5.

## Remarks & Trade-offs

-   **Chunking**: Implemented a simplified custom character-based chunker. While efficient, a token-aware splitter would be more precise for strict token limits, but 4000 chars is a safe proxy for ~1000 tokens.
-   **Cost Estimates**: Token/Cost estimates are rough approximations based on Gemini 1.5 Flash public pricing.
-   **Limits**: Cohere free tier has rate limits (10/min), so rapid queries might fail.
-   **Next Steps**: Add history support, cleaner PDF parsing, and more robust error handling for API timeouts.
