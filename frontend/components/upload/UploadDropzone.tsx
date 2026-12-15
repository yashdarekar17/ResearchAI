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
      className={`group flex flex-col items-center justify-center rounded-xl border border-dashed px-5 py-7 text-center transition-all cursor-pointer select-none ${
        isDragging
          ? "border-indigo-500 bg-indigo-50/60"
          : "border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30"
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
        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl border shadow-2xs transition-colors ${
          isDragging
            ? "border-indigo-200 bg-indigo-100 text-indigo-600"
            : "border-slate-200 bg-white text-slate-600 group-hover:border-indigo-200 group-hover:text-indigo-600"
        }`}
      >
        {isDragging ? <FileCheck2 className="h-5 w-5" /> : <UploadCloud className="h-5 w-5" />}
      </div>

      <p className="text-sm font-semibold text-slate-800">
        {isDragging ? "Drop file to attach" : "Drop your documents here"}
      </p>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) inputRef.current?.click();
        }}
        className="mt-2.5 inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 hover:border-slate-300"
      >
        Browse files
      </button>

      <div className="mt-3 space-y-0.5 text-[11px] text-slate-500">
        <p>Supported: PDF, DOCX, TXT</p>
        <p className="text-slate-400">No backend file-size cap configured</p>
      </div>
    </motion.div>
  );
}
