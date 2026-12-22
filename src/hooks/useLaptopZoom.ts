import { useEffect, useState } from "react";

const NAV = 60; // a camada do fundo começa 60px abaixo do topo
// Onde o ecrã do portátil deve ficar depois do zoom (fração da janela)
const TARGET = { cx: 0.5145, cy: 0.585, h: 0.66, mobileW: 0.94 };

// ratio = dimensões reais da imagem; screen = ecrã do portátil normalizado
const SCENES = {
  desktop: {
    ratio: 4344 / 1420,
    screen: { x0: 0.2523, x1: 0.3517, y0: 0.4718, y1: 0.6521 },
  },
  mobile: {
    ratio: 941 / 1672,
    screen: { x0: 0.426, x1: 0.634, y0: 0.776, y1: 0.849 },
  },
};

function compute(vw: number, vh: number) {
  const isMobile = vw < 768;
  const { ratio, screen } = isMobile ? SCENES.mobile : SCENES.desktop;

  // background-size: cover + center, numa caixa vw x vh
  const w = vw / vh > ratio ? vw : vh * ratio;
  const h = vw / vh > ratio ? vw / ratio : vh;
  const ix = (vw - w) / 2;
  const iy = (vh - h) / 2;

  const sw = (screen.x1 - screen.x0) * w;
  const sh = (screen.y1 - screen.y0) * h;
  const scx = ix + ((screen.x0 + screen.x1) / 2) * w;
  const scy = iy + ((screen.y0 + screen.y1) / 2) * h;

  const byHeight = (TARGET.h * vh) / sh;
  const k = isMobile ? Math.min(byHeight, (TARGET.mobileW * vw) / sw) : byHeight;
  const tcx = (isMobile ? 0.5 : TARGET.cx) * vw;
  const tcy = TARGET.cy * vh - NAV;
  const ox = (tcx - k * scx) / (1 - k); // origem para o centro do ecrã cair em (tcx, tcy)
  const oy = (tcy - k * scy) / (1 - k);

  return {
    k,
    origin: `${ox}px ${oy}px`,
    screen: {
      left: tcx - (k * sw) / 2,
      top: TARGET.cy * vh - (k * sh) / 2,
      width: k * sw,
      height: k * sh,
    },
  };
}

export default function useLaptopZoom() {
  const [zoom, setZoom] = useState(() =>
    compute(window.innerWidth, window.innerHeight),
  );

  useEffect(() => {
    const onResize = () =>
      setZoom(compute(window.innerWidth, window.innerHeight));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return zoom;
}
