"use client";

import { useState, useEffect } from "react";

/**
 * Centrally managed hook to render the first page of a PDF file as a PNG Data URL.
 * Handles worker initialization and cleanup for pdfjs-dist v5+.
 */
export function usePdfRenderer(url: string | null) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!url) {
      setDataUrl(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    let isCancelled = false;
    setIsLoading(true);
    setError(null);

    (async () => {
      try {
        // Dynamic import to avoid SSR issues and keep bundle size small
        const pdfjsLib = await import("pdfjs-dist");

        // Set worker URL from CDN. Ensure matching version with pdfjs-dist package.
        // jsDelivr reliably mirrors npm package structure for ESM worker builds.
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

        const loadingTask = pdfjsLib.getDocument({
          url,
          withCredentials: true, // Crucial if files are behind auth
        });

        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);

        // Render at 2x scale for crisp quality on high-DPI screens
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context || isCancelled) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvasContext: context,
          viewport,
          canvas,
        }).promise;

        if (!isCancelled) {
          setDataUrl(canvas.toDataURL("image/png"));
          setIsLoading(false);
        }
      } catch (err: any) {
        console.error("❌ PDF Render Error:", err);
        if (!isCancelled) {
          setError(err.message || "Failed to render PDF");
          setIsLoading(false);
        }
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [url]);

  return { dataUrl, isLoading, error };
}
