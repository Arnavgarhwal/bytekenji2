import { motion } from "framer-motion";

interface FloatingShape {
  type: "rect" | "circle" | "pentagon" | "triangle" | "dot";
  x: string;
  y: string;
  size: string;
  rotate?: number;
  delay?: number;
  duration?: number;
  opacity?: number;
  dashed?: boolean;
}

interface Floating3DShapesProps {
  shapes: FloatingShape[];
}

export const Floating3DShapes = ({ shapes }: Floating3DShapesProps) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {shapes.map((shape, i) => {
        const delay = shape.delay ?? i * 0.5;
        const duration = shape.duration ?? 7 + i * 1.2;
        const opacity = shape.opacity ?? 0.3;

        if (shape.type === "dot") {
          return (
            <motion.div
              key={i}
              className="absolute rounded-full bg-primary"
              style={{
                left: shape.x,
                top: shape.y,
                width: shape.size,
                height: shape.size,
                opacity: opacity * 1.5,
              }}
              animate={{
                opacity: [opacity * 0.5, opacity * 2, opacity * 0.5],
                scale: [0.8, 1.3, 0.8],
              }}
              transition={{ duration: duration * 0.5, repeat: Infinity, ease: "easeInOut", delay }}
            />
          );
        }

        if (shape.type === "pentagon") {
          return (
            <motion.div
              key={i}
              className="absolute"
              style={{ left: shape.x, top: shape.y, width: shape.size, height: shape.size }}
              animate={{
                y: [5, -12, 5],
                rotate: [0, 12, 0],
                scale: [1, 1.04, 1],
              }}
              transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <polygon
                  points="50,5 95,35 80,90 20,90 5,35"
                  fill={`hsl(var(--primary) / ${opacity * 0.3})`}
                  stroke={`hsl(var(--primary) / ${opacity})`}
                  strokeWidth="1"
                  strokeDasharray={shape.dashed ? "5,5" : "none"}
                />
              </svg>
            </motion.div>
          );
        }

        if (shape.type === "triangle") {
          return (
            <motion.div
              key={i}
              className="absolute"
              style={{ left: shape.x, top: shape.y, width: shape.size, height: shape.size }}
              animate={{
                y: [-8, 10, -8],
                rotate: [shape.rotate ?? 0, (shape.rotate ?? 0) - 8, shape.rotate ?? 0],
                x: [-3, 5, -3],
              }}
              transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <polygon
                  points="50,10 90,85 10,85"
                  fill={`hsl(var(--primary) / ${opacity * 0.3})`}
                  stroke={`hsl(var(--primary) / ${opacity})`}
                  strokeWidth="1.5"
                />
              </svg>
            </motion.div>
          );
        }

        if (shape.type === "circle") {
          return (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                left: shape.x,
                top: shape.y,
                width: shape.size,
                height: shape.size,
                border: `1px ${shape.dashed ? "dashed" : "solid"} hsl(var(--primary) / ${opacity})`,
                background: `hsl(var(--primary) / ${opacity * 0.15})`,
              }}
              animate={{
                y: [-10, 12, -10],
                scale: [1, 1.06, 1],
              }}
              transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
            />
          );
        }

        // rect (default)
        return (
          <motion.div
            key={i}
            className="absolute"
            style={{
              left: shape.x,
              top: shape.y,
              width: shape.size,
              height: shape.size,
            }}
            animate={{
              y: [-12, 14, -12],
              rotateX: [4, -5, 4],
              rotateY: [-8, 8, -8],
              rotateZ: [shape.rotate ?? -8, (shape.rotate ?? -8) + 10, shape.rotate ?? -8],
            }}
            transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
          >
            <div
              className="w-full h-full rounded-2xl backdrop-blur-sm"
              style={{
                border: `1px solid hsl(var(--primary) / ${opacity})`,
                background: `linear-gradient(135deg, hsl(var(--primary) / ${opacity * 0.4}), hsl(var(--accent) / ${opacity * 0.3}))`,
                boxShadow: `0 0 40px hsl(var(--primary) / ${opacity * 0.3})`,
                transform: `rotate(${shape.rotate ?? -10}deg)`,
              }}
            />
          </motion.div>
        );
      })}
    </div>
  );
};
