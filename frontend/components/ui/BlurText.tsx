"use client";

import { motion } from "framer-motion";

interface BlurTextProps {
  text: string;
  className?: string;
}

/**
 * Lightweight React Bits-inspired staggered word reveal for hero headings.
 */
export function BlurText({ text, className = "" }: BlurTextProps) {
  const words = text.split(" ");

  return (
    <h1 className={className}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, filter: "blur(6px)", y: 6 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{
            duration: 0.35,
            delay: index * 0.05,
            ease: "easeOut",
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </h1>
  );
}
