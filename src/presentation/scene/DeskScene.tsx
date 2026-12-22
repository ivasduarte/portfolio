import { useEffect, useRef, useState, type ReactNode } from "react";
import { transition, type CameraEvent, type Focus } from "../../domain/camera/cameraMachine";
import { LAYOUTS, type Rect, type Target } from "./sceneLayout";
import "./scene.css";

interface Props {
  focus: Focus;
  onFocusChange: (focus: Focus) => void;
  theme: "light" | "dark";
  renderLaptop?: (screen: { left: number; top: number; width: number; height: number }) => ReactNode;
  gallery?: ReactNode;
}

const DURATION = 800;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const viewport = () => ({ vw: window.innerWidth, vh: window.innerHeight });

const HOTSPOTS: { id: Target; event: CameraEvent; label: string; from: Focus[] }[] = [
  { id: "wall", event: "WALL", label: "Ver os quadros da parede", from: ["overview"] },
  { id: "laptop", event: "LAPTOP", label: "Focar o portátil", from: ["overview", "chair_approach", "desk_notebook"] },
  { id: "notebook", event: "NOTEBOOK", label: "Focar o caderno", from: ["chair_approach", "desk_laptop"] },
  { id: "chair", event: "APPROACH", label: "Sentar à secretária", from: ["overview"] },
];

export default function DeskScene({ focus, onFocusChange, theme, renderLaptop, gallery }: Props) {
  const [size, setSize] = useState(viewport);
  const world = useRef<HTMLDivElement>(null);
  const pose = useRef({ x: 0, y: 0, z: 1 });

  const { vw, vh } = size;
  const layout = LAYOUTS[vw < 768 ? "mobile" : "desktop"];
  const wide = vw / vh > layout.ratio;
  const w = wide ? vw : vh * layout.ratio;
  const h = wide ? vw / layout.ratio : vh;
  const ix = (vw - w) / 2;
  const iy = (vh - h) / 2;

  // Pose final: translação (x, y) e zoom (z) que enquadram o retângulo
  const poseFor = (rect?: Rect) => {
    if (!rect) return { x: 0, y: 0, z: 1 };
    const [x0, y0, x1, y1] = rect;
    const z = Math.max(1, Math.min(vw / ((x1 - x0) * w), vh / ((y1 - y0) * h)));
    return {
      x: clamp(vw / 2 - ix - ((x0 + x1) / 2) * w * z, vw - ix - w * z, -ix),
      y: clamp(vh / 2 - iy - ((y0 + y1) / 2) * h * z, vh - iy - h * z, -iy),
      z,
    };
  };
  const target = poseFor(focus === "overview" ? undefined : layout.views[focus]);

  useEffect(() => {
    const onResize = () => setSize(viewport());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (focus === "overview") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFocusChange(transition(focus, "BACK"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, onFocusChange]);

  // Loop de animação: escreve direto no DOM, sem re-renders
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const from = { ...pose.current };
    const idle = focus === "overview" || focus === "chair_approach";
    const pointer = { x: 0, y: 0 };
    const drift = { x: 0, y: 0 };
    let elapsed = 0;
    let last = performance.now();
    let frame = 0;

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX / vw - 0.5;
      pointer.y = e.clientY / vh - 0.5;
    };

    const tick = (now: number) => {
      const dt = clamp(now - last, 0, 50);
      last = now;
      elapsed += dt;
      const still = reduced.matches;
      const t = still ? 1 : ease(Math.min(elapsed / DURATION, 1));
      const mix = (a: number, b: number) => a + (b - a) * t;
      const p = (pose.current = {
        x: mix(from.x, target.x),
        y: mix(from.y, target.y),
        z: mix(from.z, target.z),
      });

      const damp = 1 - Math.exp(-dt / 180);
      const amp = idle && !still ? 1 : 0;
      drift.x += (-pointer.x * 14 * amp - drift.x) * damp;
      drift.y += (-pointer.y * 10 * amp - drift.y) * damp;
      // Folga de escala para o parallax não mostrar as margens
      const z = p.z * (1 + amp * (0.02 + 0.003 * Math.sin(now / 1400)));
      const extraX = ((z - p.z) * w) / 2;
      const extraY = ((z - p.z) * h) / 2;
      const x = clamp(p.x - extraX + drift.x, vw - ix - w * z, -ix);
      const y = clamp(p.y - extraY + drift.y, vh - iy - h * z, -iy);
      if (world.current) world.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${z})`;
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [focus, vw, vh, w, h, ix, iy, target.x, target.y, target.z]);

  const send = (event: CameraEvent) => onFocusChange(transition(focus, event));
  const [sx0, sy0, sx1, sy1] = layout.screen;

  return (
    <>
      <div className="scene" data-scene-theme={theme}>
        <div ref={world} className="scene-world" style={{ left: ix, top: iy, width: w, height: h }}>
          <img src={layout.art} alt="" className="scene-art" />
          <div
            className="scene-lamp"
            style={{ left: `${layout.lamp[0] * 100}%`, top: `${layout.lamp[1] * 100}%` }}
          />
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="scene-hotspots">
            <polygon points={layout.shapes.notebook} className="scene-notebook" />
            {HOTSPOTS.filter((spot) => spot.from.includes(focus)).map((spot) => (
              <polygon
                key={spot.id}
                points={layout.shapes[spot.id]}
                className="scene-hit"
                role="button"
                tabIndex={0}
                aria-label={spot.label}
                onClick={() => send(spot.event)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return;
                  e.preventDefault();
                  send(spot.event);
                }}
              >
                <title>{spot.label}</title>
              </polygon>
            ))}
          </svg>
        </div>
      </div>

      <nav aria-label="Controlos da cena" className="scene-controls">
        {focus === "overview" ? (
          <button onClick={() => send("APPROACH")}>Explorar a secretária</button>
        ) : (
          <button onClick={() => send("BACK")}>Voltar (Esc)</button>
        )}
        {focus !== "overview" && focus !== "wall_gallery" && (
          <button onClick={() => send(focus === "desk_laptop" ? "NOTEBOOK" : "LAPTOP")}>
            {focus === "desk_laptop" ? "Ver caderno" : "Ver portátil"}
          </button>
        )}
      </nav>

      {focus === "desk_laptop" &&
        renderLaptop?.({
          left: ix + target.x + sx0 * w * target.z,
          top: iy + target.y + sy0 * h * target.z,
          width: (sx1 - sx0) * w * target.z,
          height: (sy1 - sy0) * h * target.z,
        })}
      {focus === "wall_gallery" && gallery && <aside className="scene-gallery">{gallery}</aside>}
    </>
  );
}
