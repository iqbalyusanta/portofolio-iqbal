import React, { useEffect, useRef } from 'react';

// Lightweight FluxLines-inspired animated background; no external package required.
export function FluxLines({ darkMode = true }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let width = 0, height = 0, tick = 0;
    const pointer = { x: -1000, y: -1000, pulse: 0, down: false };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const box = canvas.getBoundingClientRect();
      width = box.width; height = box.height;
      canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const move = e => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX-r.left; pointer.y=e.clientY-r.top; };
    const click = e => { const r = canvas.getBoundingClientRect(); pointer.x=e.clientX-r.left; pointer.y=e.clientY-r.top; pointer.pulse=1; };
    const draw = () => {
      tick += 0.004;
      ctx.clearRect(0,0,width,height);
      const color = darkMode ? '255,255,255' : '20,20,20';
      for (let line=0; line<30; line++) {
        ctx.beginPath();
        const base = (line/29)*height;
        for (let x=0; x<=width+8; x+=8) {
          const wave = Math.sin(x*0.006 + tick*2 + line*0.23)*18 + Math.sin(x*0.013-tick+line*.11)*7;
          const dx=x-pointer.x, dy=base-pointer.y;
          const influence=Math.exp(-(dx*dx+dy*dy)/22000)*(26 + pointer.pulse*18);
          const y=base+wave+influence;
          if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.strokeStyle=`rgba(${color},${0.055 + (line%5)*0.018})`;
        ctx.lineWidth=line%7===0?1.35:.7;
        ctx.stroke();
      }
      pointer.pulse *= 0.965;
      raf=requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener('resize',resize); window.addEventListener('pointermove',move,{passive:true}); window.addEventListener('pointerdown',click,{passive:true});
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',click);};
  },[darkMode]);
  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full pointer-events-auto opacity-90" />;
}
