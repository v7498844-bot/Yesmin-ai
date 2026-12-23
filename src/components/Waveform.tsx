import React, { useEffect, useRef } from "react";
import { YasminState } from "../hooks/useYasmin";

interface WaveformProps {
  state: YasminState;
}

export const Waveform: React.FC<WaveformProps> = ({ state }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let step = 0;

    const render = () => {
      step += 0.05;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const isActive = state === "listening" || state === "speaking";
      const bars = 24;
      const barWidth = canvas.width / bars - 4;

      for (let i = 0; i < bars; i++) {
        let height = 4;
        if (isActive) {
          const freq = Math.sin(step + i * 0.3) * 0.5 + 0.5;
          const randomFactor = Math.random() * 0.3;
          height = Math.max(6, (freq + randomFactor) * (canvas.height * 0.7));
        }

        const x = i * (barWidth + 4) + 2;
        const y = (canvas.height - height) / 2;

        const gradient = ctx.createLinearGradient(0, y, 0, y + height);
        if (state === "speaking") {
          gradient.addColorStop(0, "#ec4899");
          gradient.addColorStop(1, "#8b5cf6");
        } else if (state === "listening") {
          gradient.addColorStop(0, "#06b6d4");
          gradient.addColorStop(1, "#3b82f6");
        } else {
          gradient.addColorStop(0, "#475569");
          gradient.addColorStop(1, "#334155");
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, height, 4);
        ctx.fill();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [state]);

  return (
    <div className="w-full max-w-xs mx-auto px-4 py-2">
      <canvas
        ref={canvasRef}
        width={280}
        height={48}
        className="w-full h-12 rounded-xl bg-slate-900/60 border border-purple-500/20 shadow-inner"
      />
    </div>
  );
};
