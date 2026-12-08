import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  phase: number;
  rotation: number;
  rotationSpeed: number;
  detailed: boolean;
}

function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  opacity: number,
  detailed: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.lineCap = "round";

  const drawArms = (strokeStyle: string, lineWidth: number) => {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      ctx.moveTo(0, 0);
      ctx.lineTo(cos * size, sin * size);

      if (detailed && size >= 6) {
        const bx = cos * (size * 0.58);
        const by = sin * (size * 0.58);
        const branchLen = size * 0.34;
        const a1 = angle + Math.PI / 4;
        const a2 = angle - Math.PI / 4;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a1) * branchLen, by + Math.sin(a1) * branchLen);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a2) * branchLen, by + Math.sin(a2) * branchLen);
      }
    }
    ctx.stroke();

    // Pequeño centro brillante
    ctx.fillStyle = strokeStyle;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.8, size * 0.14), 0, Math.PI * 2);
    ctx.fill();
  };

  // Borde sutil azul hielo para visibilidad en fondos claros y oscuros sin manchar
  drawArms(`rgba(125, 175, 225, ${opacity * 0.55})`, detailed ? 2.2 : 1.7);
  // Copo blanco nítido
  drawArms(`rgba(255, 255, 255, ${opacity})`, detailed ? 1.35 : 1.05);

  ctx.restore();
}

/**
 * Efecto de copos de nieve cayendo suavemente en toda la web.
 * Usa un canvas fijo sin eventos de puntero para no interferir con la interacción.
 */
export function ChristmasSnow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const flakeCount = width < 640 ? 34 : 56;
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, (_, i) => {
      const detailed = i % 2 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: detailed ? 6 + Math.random() * 5.5 : 3.5 + Math.random() * 2.5,
        speedY: 0.55 + Math.random() * 1.15,
        speedX: (Math.random() - 0.5) * 0.35,
        opacity: 0.65 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.016,
        detailed,
      };
    });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.phase += 0.016;
        f.rotation += f.rotationSpeed;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.phase) * 0.45;

        if (f.y > height + 16) {
          f.y = -16;
          f.x = Math.random() * width;
        }
        if (f.x > width + 16) {
          f.x = -16;
        } else if (f.x < -16) {
          f.x = width + 16;
        }

        drawSnowflake(ctx, f.x, f.y, f.size, f.rotation, f.opacity, f.detailed);
      }

      animationFrameId = window.requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-40 pointer-events-none select-none"
    />
  );
}

/**
 * Montoncitos de nieve esponjosa acumulada en bordes superiores de tarjetas, encabezados o footer.
 */
export function SnowCap({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 28"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_2px_3px_rgba(148,187,233,0.35)] ${className}`}
    >
      {/* Sombra azul hielo suave debajo del montoncito */}
      <path
        d="M0,10 C12,2 26,3 38,11 C48,17 56,5 72,4 C88,3 98,16 112,13 C124,10 134,2 152,3 C170,4 180,17 194,13 C206,9 218,3 232,8 C236,9 238,11 240,12 L240,0 L0,0 Z"
        fill="rgba(219, 234, 254, 0.9)"
        transform="translate(0, 3)"
      />
      {/* Montoncitos blancos esponjosos */}
      <path
        d="M0,11 C12,2 26,3 38,11 C48,17 56,5 72,4 C88,3 98,16 112,13 C124,10 134,2 152,3 C170,4 180,17 194,13 C206,9 218,3 232,8 C236,9 238,11 240,12 L240,0 L0,0 Z"
        fill="#ffffff"
      />
    </svg>
  );
}

/**
 * Montoncito de nieve individual para posar sobre esquinas de tarjetas, botones, sellos o el footer.
 */
export function SnowMound({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 36"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_2px_4px_rgba(100,149,210,0.32)] ${className}`}
    >
      {/* Base azul hielo */}
      <path
        d="M6,30 C6,22 14,16 25,18 C31,9 44,5 58,9 C67,3 83,4 91,14 C102,13 114,20 114,29 C114,33 106,34 94,34 L24,34 C12,34 6,33 6,30 Z"
        fill="#dbeafe"
      />
      {/* Capa superior blanca esponjosa */}
      <path
        d="M8,28 C8,20 16,15 26,17 C32,8 45,4 58,8 C67,2 82,3 90,13 C101,12 112,18 112,27 C112,30 104,31 93,31 L25,31 C14,31 8,30 8,28 Z"
        fill="#ffffff"
      />
      {/* Pequeños copitos/brillos al lado */}
      <circle cx="22" cy="12" r="2" fill="#ffffff" />
      <circle cx="97" cy="9" r="1.6" fill="#ffffff" />
    </svg>
  );
}
