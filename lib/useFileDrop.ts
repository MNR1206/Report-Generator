"use client";

import { useRef, useState } from "react";

/**
 * Drag & drop file dari luar browser (Explorer/desktop) ke sebuah area.
 * Hanya bereaksi pada drag yang membawa "Files", jadi tidak bentrok dengan
 * dnd-kit (yang memakai pointer events untuk mengurutkan kartu).
 */
export function useFileDrop(
  onFiles: (files: File[]) => void,
  accept: (f: File) => boolean,
  disabled = false
) {
  const [isOver, setIsOver] = useState(false);
  const depth = useRef(0);

  const hasFiles = (e: React.DragEvent) =>
    Array.from(e.dataTransfer?.types ?? []).includes("Files");

  return {
    isOver,
    dropProps: {
      onDragEnter(e: React.DragEvent) {
        if (disabled || !hasFiles(e)) return;
        e.preventDefault();
        depth.current++;
        setIsOver(true);
      },
      onDragOver(e: React.DragEvent) {
        if (disabled || !hasFiles(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
      },
      onDragLeave(e: React.DragEvent) {
        if (!hasFiles(e)) return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setIsOver(false);
      },
      onDrop(e: React.DragEvent) {
        if (!hasFiles(e)) return;
        e.preventDefault();
        depth.current = 0;
        setIsOver(false);
        if (disabled) return;
        const files = Array.from(e.dataTransfer.files).filter(accept);
        if (files.length > 0) onFiles(files);
      },
    },
  };
}
