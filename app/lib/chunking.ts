export function chunkText(text: string, maxChunkSize: number = 4000, overlap: number = 400): string[] {
    if (!text) return [];

    const chunks: string[] = [];
    let start = 0;
    const textLength = text.length;

    while (start < textLength) {
        let end = start + maxChunkSize;

        // If we're not at the very end of the text, try to find a nice breaking point
        if (end < textLength) {
            // Look for a breaking point in the last 15% of the chunk
            const lookbackWindow = Math.floor(maxChunkSize * 0.15);
            const checkStart = Math.max(start, end - lookbackWindow);
            const windowText = text.slice(checkStart, end);

            // Priority of split: double newline > newline > period space > space
            let breakIndex = windowText.lastIndexOf("\n\n");
            if (breakIndex === -1) breakIndex = windowText.lastIndexOf("\n");
            if (breakIndex === -1) breakIndex = windowText.lastIndexOf(". ");
            if (breakIndex === -1) breakIndex = windowText.lastIndexOf(" ");

            if (breakIndex !== -1) {
                // Adjust end to be relative to the start of the text
                end = checkStart + breakIndex + 1; // Include the delimiter in the chunk (mostly)
            }
        }

        const chunk = text.slice(start, end).trim();
        if (chunk.length > 0) {
            chunks.push(chunk);
        }

        // Move start forward, subtracting overlap
        start = end - overlap;

        // Safety check to ensure we always move forward
        if (start <= end - maxChunkSize) {
            start = end; // Force move if stuck
        }
    }

    return chunks;
}
