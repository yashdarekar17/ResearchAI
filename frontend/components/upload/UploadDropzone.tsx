"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, FileCheck2 } from "lucide-react";
import { motion } from "framer-motion";

interface UploadDropzoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export function UploadDropzone({
  onFileSelect,
  disabled = false,
  inputRef: externalRef,
}: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = externalRef ?? internalRef;

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
    e.target.value = "";
  };

  return (
    <motion.div
      whileHover={disabled ? undefined : { scale: 1.005 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !disabled) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`group flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-7 text-center transition-all cursor-pointer select-none ${isDragging
        ? "border-[#0D0D0D] bg-white"
        : "border-[#D9D9E3] bg-white/80 hover:border-[#0D0D0D]/40 hover:bg-white"
        } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
        onChange={handleInputChange}
        disabled={disabled}
        className="hidden"
      />

      <div
        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${isDragging
          ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
          : "border-[#E5E5E5] bg-[#F7F7F8] text-[#0D0D0D] group-hover:bg-[#0D0D0D] group-hover:text-white group-hover:border-[#0D0D0D]"
          }`}
      >
        {isDragging ? <FileCheck2 className="h-4 w-4" /> : <UploadCloud className="h-4 w-4" />}
      </div>

      <p className="text-sm font-medium text-[#0D0D0D]">
        {isDragging ? "Drop file to index" : "Drop a file here, or click to browse"}
      </p>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#6E6E80]">
        <span>PDF, DOCX, TXT</span>
        <span>·</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!disabled) inputRef.current?.click();
          }}
          className="font-medium text-[#0D0D0D] underline underline-offset-2 hover:opacity-75"
        >
          Choose file
        </button>
      </div>
    </motion.div>
  );
}
