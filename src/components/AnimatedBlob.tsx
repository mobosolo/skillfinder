import { motion } from 'motion/react';

interface AnimatedBlobProps {
  color: string;
  size: string;
  position: { top?: string; bottom?: string; left?: string; right?: string };
  delay?: number;
}

export function AnimatedBlob({ color, size, position, delay = 0 }: AnimatedBlobProps) {
  return (
    <motion.div
      className="absolute rounded-full blur-3xl opacity-30"
      style={{
        background: color,
        width: size,
        height: size,
        ...position,
      }}
      animate={{
        scale: [1, 1.2, 1],
        rotate: [0, 90, 0],
        x: [0, 30, 0],
        y: [0, -30, 0],
      }}
      transition={{
        duration: 20,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    />
  );
}
