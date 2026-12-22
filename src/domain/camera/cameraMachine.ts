export type Focus = "overview" | "chair_approach" | "desk_laptop" | "desk_notebook" | "wall_gallery";
export type CameraEvent = "APPROACH" | "LAPTOP" | "NOTEBOOK" | "WALL" | "BACK";

const transitions: Record<Focus, Partial<Record<CameraEvent, Focus>>> = {
  overview: { APPROACH: "chair_approach", LAPTOP: "desk_laptop", WALL: "wall_gallery" },
  chair_approach: { LAPTOP: "desk_laptop", NOTEBOOK: "desk_notebook", BACK: "overview" },
  desk_laptop: { NOTEBOOK: "desk_notebook", BACK: "chair_approach" },
  desk_notebook: { LAPTOP: "desk_laptop", BACK: "chair_approach" },
  wall_gallery: { BACK: "overview" },
};

export const transition = (state: Focus, event: CameraEvent): Focus =>
  transitions[state][event] ?? state;
