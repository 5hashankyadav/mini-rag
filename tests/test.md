# RAG System Test Plan

## Overview
This document outlines the testing strategy for the Mini RAG application.

## 1. Ingestion Testing
- [ ] **Text Ingestion**: Verify that pasted text is chunked, embedded, and stored in Pinecone.
- [ ] **PDF Ingestion**: Verify that PDF files are parsed correctly using `pdf-parse`.
- [ ] **Vector Check**: Confirm vectors appear in the Pinecone dashboard with correct 768 dimensions.

## 2. Retrieval Testing
- [ ] **Semantic Search**: Verify that queries return semantically relevant chunks from Pinecone.
- [ ] **Reranking**: Verify that Cohere reorders the results correctly to prioritize the most relevant context.

## 3. LLM Answer Testing
- [ ] **Abstractive Synthesis**: Ensure Gemini generates a summary rather than literal extraction.
- [ ] **Citations**: Verify that [1], [2], etc. correctly map to the retrieved sources.
- [ ] **Graceful Failure**: Verify the system handles "out of context" questions properly.

## 4. UI/UX Testing
- [ ] **Glassmorphism**: Check backdrop blur and transparency on various browsers.
- [ ] **Metrics Display**: Confirm latency and cost calculations are visible.
- [ ] **Responsiveness**: Verify the grid layout on mobile and desktop.
