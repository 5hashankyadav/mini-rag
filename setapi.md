# API Key Setup Guide

This guide will help you obtain and configure the necessary API keys for the Mini RAG application.

## 1. Google Gemini API Key (Embeddings & LLM)
1.  Go to [Google AI Studio](https://aistudio.google.com/).
2.  Click on **Get API key** (usually top left).
3.  Click **Create API key**.
4.  Copy the key.
5.  In your `.env` file, set `GOOGLE_GENERATIVE_AI_API_KEY` to this value.

## 2. Pinecone API Key (Vector Database)
1.  Go to [Pinecone Console](https://app.pinecone.io/) and sign up/login.
2.  Navigate to **API Keys**.
3.  Click **Create API Key**.
4.  Name it (e.g., "mini-rag") and create it.
5.  Copy the key.
6.  In your `.env` file, set `PINECONE_API_KEY` to this value.
7.  **Create Index**:
    -   Go to **Indexes**.
    -   Click **Create Index**.
    -   **Name**: `mini-rag` (or whatever you prefer, just match `PINECONE_INDEX_NAME` in `.env`).
    -   **Dimensions**: `768` (This is critical: `text-embedding-004` output dimension is 768).
    -   **Metric**: `cosine`.
    -   Click **Create Index**.

## 3. Cohere API Key (Reranking)
1.  Go to [Cohere Dashboard](https://dashboard.cohere.com/) and sign up/login.
2.  Navigate to **API Keys**.
3.  Create a generic Trial key (free).
4.  Copy the key.
5.  In your `.env` file, set `COHERE_API_KEY` to this value.

## 4. Final Configuration
Ensure your `.env` file looks like this:

```env
# Google Gemini API Key
GOOGLE_GENERATIVE_AI_API_KEY=AIzaSy...

# Pinecone Database
PINECONE_API_KEY=pcsk_...
PINECONE_INDEX_NAME=mini-rag

# Cohere API Key
COHERE_API_KEY=v...
```
