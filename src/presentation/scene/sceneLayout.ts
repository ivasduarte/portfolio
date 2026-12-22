import desktopArt from "../../assets/fundo.png";
import mobileArt from "../../assets/fundo-movel.png";
import type { Focus } from "../../domain/camera/cameraMachine";

export type Rect = [x0: number, y0: number, x1: number, y1: number]; // normalizado à imagem
export type Target = "chair" | "laptop" | "notebook" | "wall";

interface Layout {
  art: string;
  ratio: number;
  lamp: [number, number];
  screen: Rect;
  shapes: Record<Target, string>; // polígonos num viewBox 1000x1000
  views: Record<Exclude<Focus, "overview">, Rect>;
}

export const LAYOUTS: Record<"desktop" | "mobile", Layout> = {
  desktop: {
    art: desktopArt,
    ratio: 4344 / 1420,
    lamp: [0.199, 0.373],
    screen: [0.2523, 0.4718, 0.3517, 0.6521],
    shapes: {
      chair: "278,1000 284,822 294,793 312,788 325,761 359,761 384,803 391,860 382,1000",
      laptop: "243,449 348,449 348,654 365,740 227,740 243,654",
      notebook: "402,753 441,753 446,784 406,784",
      wall: "271,46 422,46 422,405 271,405",
    },
    views: {
      chair_approach: [0.15, 0.35, 0.46, 0.88],
      desk_laptop: [0.235, 0.42, 0.365, 0.69],
      desk_notebook: [0.37, 0.68, 0.475, 0.86],
      wall_gallery: [0.26, 0.02, 0.43, 0.43],
    },
  },
  mobile: {
    art: mobileArt,
    ratio: 941 / 1672,
    lamp: [0.313, 0.741],
    screen: [0.426, 0.776, 0.634, 0.849],
    shapes: {
      chair: "325,1000 392,976 500,966 550,905 617,896 700,905 733,929 717,966 708,1000",
      laptop: "418,771 642,771 642,855 675,887 385,887 418,855",
      notebook: "758,890 850,890 862,905 768,905",
      wall: "463,584 830,584 830,772 463,772",
    },
    views: {
      chair_approach: [0.22, 0.7, 0.82, 0.97],
      desk_laptop: [0.4, 0.76, 0.66, 0.87],
      desk_notebook: [0.68, 0.85, 0.94, 0.94],
      wall_gallery: [0.45, 0.57, 0.85, 0.79],
    },
  },
};
