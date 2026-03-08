import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

export const PageLoader = () => {
  const [progress, setProgress] = useState(0);
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setShowLoader(false), 400);
          return 100;
        }
        // Accelerating progress
        const increment = prev < 60 ? 3 : prev < 85 ? 2 : 1;
        return Math.min(prev + increment, 100);
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {showLoader && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background overflow-hidden"
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
        >
          {/* Animated background glow rings */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute rounded-full border border-primary/10"
                style={{
                  width: `${300 + i * 200}px`,
                  height: `${300 + i * 200}px`,
                }}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{
                  opacity: [0, 0.3, 0],
                  scale: [0.8, 1.2, 0.8],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.6,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          {/* Floating particles */}
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 20 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 rounded-full bg-primary/40"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -30, 0],
                  opacity: [0, 0.8, 0],
                  scale: [0, 1.5, 0],
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          {/* Central content */}
          <div className="relative flex flex-col items-center gap-8 z-10">
            {/* Logo mark with animated border */}
            <motion.div
              className="relative"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
            >
              {/* Spinning ring */}
              <motion.div
                className="absolute -inset-3 rounded-2xl"
                style={{
                  background: "conic-gradient(from 0deg, hsl(var(--primary)), hsl(var(--accent)), hsl(var(--primary) / 0.2), hsl(var(--primary)))",
                  padding: "2px",
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <div className="w-full h-full rounded-2xl bg-background" />
              </motion.div>

              {/* Logo container */}
              <motion.div
                className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-primary via-accent to-primary flex items-center justify-center shadow-lg"
                animate={{
                  boxShadow: [
                    "0 0 20px hsl(var(--primary) / 0.3)",
                    "0 0 40px hsl(var(--primary) / 0.5)",
                    "0 0 20px hsl(var(--primary) / 0.3)",
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <span className="text-primary-foreground font-display font-bold text-4xl">D</span>
              </motion.div>
            </motion.div>

            {/* Brand name with staggered letter animation */}
            <motion.div
              className="flex items-center gap-0.5"
              initial="hidden"
              animate="visible"
            >
              {"DrizzlAi".split("").map((letter, i) => (
                <motion.span
                  key={i}
                  className={`font-display font-bold text-3xl md:text-4xl ${
                    i >= 6 ? "gradient-text" : "text-foreground"
                  }`}
                  variants={{
                    hidden: { opacity: 0, y: 20, rotateX: -90 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      rotateX: 0,
                      transition: {
                        delay: 0.4 + i * 0.08,
                        duration: 0.5,
                        ease: [0.25, 1, 0.5, 1],
                      },
                    },
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </motion.div>

            {/* Tagline */}
            <motion.p
              className="text-muted-foreground text-sm tracking-[0.3em] uppercase"
              initial={{ opacity: 0, letterSpacing: "0.5em" }}
              animate={{ opacity: 1, letterSpacing: "0.3em" }}
              transition={{ delay: 1.2, duration: 0.8, ease: "easeOut" }}
            >
              Building the Future
            </motion.p>

            {/* Progress bar */}
            <motion.div
              className="w-48 md:w-64 mt-4"
              initial={{ opacity: 0, scaleX: 0.5 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
            >
              <div className="relative h-1 w-full rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    background: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)), hsl(var(--primary)))",
                    backgroundSize: "200% 100%",
                    width: `${progress}%`,
                  }}
                  animate={{ backgroundPosition: ["0% 0%", "200% 0%"] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                />
                {/* Glow on progress tip */}
                <motion.div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-primary/50 blur-md"
                  style={{ left: `${progress}%` }}
                />
              </div>

              {/* Percentage */}
              <motion.div className="flex justify-end mt-2">
                <span className="text-xs text-muted-foreground font-mono tabular-nums">
                  {progress}%
                </span>
              </motion.div>
            </motion.div>
          </div>

          {/* Bottom ambient light */}
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[140%] h-[40%] pointer-events-none"
            style={{
              background: "radial-gradient(ellipse at 50% 100%, hsl(var(--primary) / 0.08) 0%, transparent 60%)",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
