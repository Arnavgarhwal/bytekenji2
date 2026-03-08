import { useEffect, useRef } from "react";

const STAR_COUNT = 80;

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speed: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  opacity: number;
  life: number;
  maxLife: number;
  size: number;
}

const spawnShootingStar = (w: number, h: number): ShootingStar => {
  const angle = Math.random() * 0.4 + 0.3; // ~17°–40° downward
  return {
    x: Math.random() * w * 0.8,
    y: Math.random() * h * 0.3,
    length: Math.random() * 120 + 80,
    speed: Math.random() * 6 + 4,
    angle,
    opacity: 1,
    life: 0,
    maxLife: Math.random() * 40 + 30,
    size: Math.random() * 1.5 + 1,
  };
};

export const StarField = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const shootingRef = useRef<ShootingStar[]>([]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Init stars
    starsRef.current = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.75,
      size: Math.random() * 1.8 + 0.4,
      opacity: Math.random() * 0.6 + 0.2,
      speed: Math.random() * 0.15 + 0.02,
      twinkleSpeed: Math.random() * 0.003 + 0.001,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    let lastShootingSpawn = 0;

    const animate = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // === Static stars ===
      for (const star of starsRef.current) {
        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
        const alpha = star.opacity * (0.5 + twinkle * 0.5);

        star.y -= star.speed;
        if (star.y < -5) {
          star.y = canvas.height * 0.75;
          star.x = Math.random() * canvas.width;
        }

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180, 230, 255, ${alpha})`;
        ctx.shadowBlur = star.size * 4;
        ctx.shadowColor = `rgba(0, 210, 255, ${alpha * 0.5})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // === Shooting stars ===
      // Spawn one every 3–6 seconds
      if (time - lastShootingSpawn > (Math.random() * 3000 + 3000)) {
        shootingRef.current.push(spawnShootingStar(canvas.width, canvas.height));
        lastShootingSpawn = time;
      }

      shootingRef.current = shootingRef.current.filter((s) => {
        s.life++;
        const progress = s.life / s.maxLife;
        const fade = progress < 0.3 ? progress / 0.3 : 1 - (progress - 0.3) / 0.7;
        const alpha = s.opacity * Math.max(0, fade);

        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;

        // Draw trail
        const tailX = s.x - Math.cos(s.angle) * s.length * (1 - progress * 0.5);
        const tailY = s.y - Math.sin(s.angle) * s.length * (1 - progress * 0.5);

        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        grad.addColorStop(0, `rgba(0, 210, 255, 0)`);
        grad.addColorStop(0.6, `rgba(150, 230, 255, ${alpha * 0.4})`);
        grad.addColorStop(1, `rgba(220, 245, 255, ${alpha})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(0, 210, 255, ${alpha * 0.6})`;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Bright head
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();

        return s.life < s.maxLife;
      });

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ mixBlendMode: "screen" }}
    />
  );
};
