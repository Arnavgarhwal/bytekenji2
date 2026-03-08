import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ScrollReveal";
import { FloatingParticles } from "@/components/ParallaxBackground";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

// 3D Floating geometric shapes matching the reference design
const FloatingShapes = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Top-left rounded rectangle with gradient border */}
      <motion.div
        className="absolute top-[10%] left-[5%] w-40 h-40 md:w-52 md:h-44"
        animate={{
          y: [-15, 15, -15],
          rotateX: [5, -5, 5],
          rotateY: [-10, 10, -10],
          rotateZ: [-8, 2, -8],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        style={{ perspective: 800 }}
      >
        <div className="w-full h-full rounded-2xl border border-primary/40 bg-gradient-to-br from-primary/10 to-accent/10 backdrop-blur-sm shadow-[0_0_40px_hsl(var(--primary)/0.15)] rotate-[-12deg]" />
      </motion.div>

      {/* Left-center rounded rectangle with gradient fill */}
      <motion.div
        className="absolute top-[45%] left-[2%] w-36 h-36 md:w-44 md:h-44"
        animate={{
          y: [10, -20, 10],
          rotateX: [-8, 8, -8],
          rotateY: [5, -15, 5],
          rotateZ: [5, -5, 5],
        }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        style={{ perspective: 800 }}
      >
        <div className="w-full h-full rounded-2xl bg-gradient-to-br from-primary/20 via-accent/15 to-primary/10 border border-primary/30 shadow-[0_0_50px_hsl(var(--primary)/0.2)] rotate-[8deg]" />
      </motion.div>

      {/* Right-center rounded rectangle */}
      <motion.div
        className="absolute top-[40%] right-[3%] w-36 h-32 md:w-48 md:h-40"
        animate={{
          y: [-10, 15, -10],
          rotateX: [3, -7, 3],
          rotateY: [8, -8, 8],
          rotateZ: [3, -3, 3],
        }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        style={{ perspective: 800 }}
      >
        <div className="w-full h-full rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/15 to-accent/10 backdrop-blur-sm shadow-[0_0_35px_hsl(var(--primary)/0.15)] rotate-[5deg]" />
      </motion.div>

      {/* Top-right pentagon with dashed border */}
      <motion.div
        className="absolute top-[15%] right-[20%] w-28 h-28 md:w-36 md:h-36"
        animate={{
          y: [5, -15, 5],
          rotate: [0, 15, 0],
          scale: [1, 1.05, 1],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon
            points="50,5 95,35 80,90 20,90 5,35"
            fill="none"
            stroke="hsl(var(--primary) / 0.3)"
            strokeWidth="1"
            strokeDasharray="5,5"
          />
          <polygon
            points="50,5 95,35 80,90 20,90 5,35"
            fill="hsl(var(--primary) / 0.05)"
          />
        </svg>
      </motion.div>

      {/* Bottom-left triangle */}
      <motion.div
        className="absolute bottom-[15%] left-[15%] w-24 h-24 md:w-32 md:h-32"
        animate={{
          y: [-10, 10, -10],
          rotate: [0, -10, 0],
          x: [-5, 5, -5],
        }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon
            points="50,10 90,85 10,85"
            fill="hsl(var(--primary) / 0.08)"
            stroke="hsl(var(--primary) / 0.3)"
            strokeWidth="1.5"
          />
        </svg>
      </motion.div>

      {/* Small glowing dots */}
      <motion.div
        className="absolute top-[20%] left-[40%] w-3 h-3 rounded-full bg-primary/60"
        animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-[60%] right-[35%] w-2.5 h-2.5 rounded-full bg-accent/60"
        animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.3, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
      <motion.div
        className="absolute bottom-[30%] right-[25%] w-3.5 h-3.5 rounded-full bg-primary/50"
        animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.9, 1.1, 0.9] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
    </div>
  );
};

export const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Dot Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(hsl(var(--primary)/0.15)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />

      {/* Floating 3D Shapes */}
      <FloatingShapes />
      <FloatingParticles count={12} />

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          {/* Heading */}
          <ScrollReveal animation="scale" duration={0.8}>
            <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight">
              <span className="gradient-text">DrizzlAi</span>
            </h1>
          </ScrollReveal>

          {/* Subheading */}
          <ScrollReveal animation="slideUp" delay={0.2}>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto">
              Built with Precision. Designed for Performance.
            </p>
          </ScrollReveal>

          {/* Single CTA */}
          <ScrollReveal animation="slideUp" delay={0.4}>
            <Link to="/get-started">
              <Button variant="hero" size="lg">
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </ScrollReveal>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float">
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
          <div className="w-1.5 h-3 bg-primary rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
};
