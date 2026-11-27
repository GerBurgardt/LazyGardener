"use client";

import { useEffect, useRef, useState } from "react";
import { EstadoHumedad } from "@/lib/estadoHumedad";

interface Props {
  estado: EstadoHumedad;
}

interface Medidas {
  ancho: number;
  alto: number;
  yAncla: number | null; // altura (desde arriba) del texto de referencia
}

const FRACCION_RESPALDO = 0.55; // altura desde arriba si no se encuentra el texto
const CENTRO = 30;
const AMPLITUD = 8;
const SEPARACION = 32; // distancia vertical entre cada par de hojas
const HOJA = "M0 0 C6 -7 17 -6 22 1 C16 8 6 8 0 0 Z";
const PETALOS: [number, number][] = [
  [3.2, 0],
  [1, 3.04],
  [-2.59, 1.88],
  [-2.59, -1.88],
  [1, -3.04],
];

const r = (n: number) => Math.round(n * 10) / 10;

const ESTILO = {
  seca: { tallo: "#a16207", grosor: 2.2, hoja: ["#ca8a04", "#a16207"], escala: 1, angulo: -22, dobles: false },
  ok: { tallo: "#15803d", grosor: 2.6, hoja: ["#22c55e", "#16a34a"], escala: 1, angulo: -22, dobles: false },
  mojada: { tallo: "#166534", grosor: 3, hoja: ["#4ade80", "#22c55e"], escala: 1.25, angulo: -32, dobles: true },
} as const;

function Flor({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${r(x)} ${r(y)})`}>
      {PETALOS.map(([dx, dy], k) => (
        <circle key={k} cx={dx} cy={dy} r="2.4" fill="#f472b6" />
      ))}
      <circle r="1.8" fill="#fde047" />
    </g>
  );
}

export default function Enredadera({ estado }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [tam, setTam] = useState<Medidas>({ ancho: 360, alto: 420, yAncla: null });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => {
      const ancla = el.parentElement?.querySelector<HTMLElement>("[data-tope-enredadera]");
      let yAncla: number | null = null;
      if (ancla) {
        const a = ancla.getBoundingClientRect();
        const c = el.getBoundingClientRect();
        yAncla = Math.round(a.top - c.top + a.height / 2);
      }
      setTam({
        ancho: Math.max(200, Math.round(el.clientWidth)),
        alto: Math.max(120, Math.round(el.clientHeight)),
        yAncla,
      });
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { ancho, alto, yAncla } = tam;
  const e = ESTILO[estado];
  const mojada = estado === "mojada";
  const yTope = mojada ? 14 : r(yAncla ?? alto * FRACCION_RESPALDO);
  const x = (y: number) => CENTRO + AMPLITUD * Math.sin((alto - y) / 11);

  // tallo vertical, desde la base hasta yTope
  let dTallo = "";
  for (let y = alto; y > yTope; y -= 4) dTallo += `${dTallo ? "L" : "M"}${r(x(y))} ${y} `;
  dTallo += `L${r(x(yTope))} ${yTope}`;

  // recorrido por el borde superior y bajada por la derecha (solo bien regada)
  const xS = x(14);
  const yRun = (xx: number) =>
    -3 + 3 * Math.min(1, Math.max(0, (xx - (xS + 16)) / 30)) * Math.sin(xx / 9);
  const xe = ancho - 14;
  const yEnd = yRun(xe);

  let dTop = "";
  const hojasTope: number[] = [];
  const hojasDer: number[] = [];
  if (mojada) {
    dTop = `M${r(xS)} 14 Q${r(xS)} -5 ${r(xS + 16)} -3 `;
    for (let xx = xS + 20; xx <= xe; xx += 4) dTop += `L${r(xx)} ${r(yRun(xx))} `;
    dTop += `Q${r(ancho - 4)} ${r(yEnd - 2)} ${r(ancho - 8)} ${r(yEnd + 14)} `;
    for (let yy = yEnd + 18; yy <= 112; yy += 4) {
      dTop += `L${r(ancho - 8 + 2.5 * Math.sin(yy / 9))} ${r(yy)} `;
    }
    for (let xx = xS + 34; xx <= xe - 6; xx += 30) hojasTope.push(xx);
    for (let yy = yEnd + 30; yy <= 105; yy += 24) hojasDer.push(yy);
  }

  const cantidad = Math.max(0, Math.floor((alto - 20) / SEPARACION));
  const nodos = Array.from({ length: cantidad }, (_, i) => i);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0">
      <svg
        className="block"
        width={ancho}
        height={alto}
        viewBox={`0 0 ${ancho} ${alto}`}
        style={{ overflow: "visible" }}
        aria-hidden="true"
      >
        {/* tallo principal */}
        <path d={dTallo} stroke={e.tallo} strokeWidth={e.grosor} fill="none" strokeLinecap="round" />
        <ellipse cx={CENTRO} cy={alto - 3} rx="20" ry="5" fill="#92400e" />

        {/* punta de la enredadera */}
        {!mojada && (
          <circle
            cx={r(x(yTope))}
            cy={yTope}
            r="2.8"
            fill={estado === "ok" ? "#86efac" : "#a16207"}
          />
        )}

        {/* hojas del tallo */}
        {nodos.map((i) => {
          const y = alto - 22 - i * SEPARACION;
          if (y < yTope + 8) return null;
          if (estado === "seca" && i % 3 !== 0) return null; // pocas hojas
          const px = r(x(y));
          const lado = i % 2 === 0 ? 1 : -1;
          const lados = e.dobles ? [1, -1] : [lado];

          return (
            <g key={i}>
              {lados.map((l) => (
                <g
                  key={l}
                  transform={`translate(${px} ${y}) scale(${l * e.escala} ${e.escala}) rotate(${e.angulo})`}
                >
                  <path d={HOJA} fill={e.hoja[(i + (l === 1 ? 0 : 1)) % 2]} />
                  <path d="M1 0 L18 1" stroke="rgba(0,0,0,0.18)" strokeWidth="0.8" fill="none" />
                  {mojada && (
                    <circle cx="17" cy="3" r="1.6" fill="#bfdbfe" stroke="#60a5fa" strokeWidth="0.6" />
                  )}
                </g>
              ))}

              {estado === "ok" && i % 4 === 3 && (
                <path
                  d="M0 0 q7 -5 10 1 q2 6 -5 6"
                  stroke={e.tallo}
                  fill="none"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  transform={`translate(${px} ${y - 8}) scale(${-lado} 1)`}
                />
              )}

              {mojada && i % 3 === 2 && <Flor x={px} y={y - 14} />}
            </g>
          );
        })}

        {/* BIEN REGADA: sigue por el borde de arriba y cuelga por la derecha */}
        {mojada && (
          <g>
            <path
              d={dTop}
              stroke={e.tallo}
              strokeWidth={e.grosor}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {hojasTope.map((xx, k) => (
              <g key={`t${k}`}>
                <g
                  transform={`translate(${r(xx)} ${r(yRun(xx))}) scale(${e.escala}) rotate(${k % 2 === 0 ? 100 : 80})`}
                >
                  <path d={HOJA} fill={e.hoja[k % 2]} />
                  <path d="M1 0 L18 1" stroke="rgba(0,0,0,0.18)" strokeWidth="0.8" fill="none" />
                  <circle cx="17" cy="3" r="1.6" fill="#bfdbfe" stroke="#60a5fa" strokeWidth="0.6" />
                </g>
                {k % 3 === 1 && <Flor x={xx} y={yRun(xx) - 5} />}
              </g>
            ))}

            {hojasDer.map((yy, m) => {
              const lado = m % 2 === 0 ? 1 : -1;
              const px = r(ancho - 8 + 2.5 * Math.sin(yy / 9));
              return (
                <g
                  key={`d${m}`}
                  transform={`translate(${px} ${r(yy)}) scale(${lado * e.escala} ${e.escala}) rotate(60)`}
                >
                  <path d={HOJA} fill={e.hoja[m % 2]} />
                  <path d="M1 0 L18 1" stroke="rgba(0,0,0,0.18)" strokeWidth="0.8" fill="none" />
                  <circle cx="17" cy="3" r="1.6" fill="#bfdbfe" stroke="#60a5fa" strokeWidth="0.6" />
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
}