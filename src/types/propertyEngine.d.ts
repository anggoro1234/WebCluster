export interface BrickTextOptions {
  sectionEl?: HTMLElement | null;
  stageEl: HTMLElement | null;
  canvasEl: HTMLCanvasElement | null;
  headingEl?: HTMLElement | null;
  text?: string;
  durationMs?: number;
  onReady?: (ready: boolean) => void;
}

export interface BrickTextController {
  replay: () => void;
  pause?: () => void;
  destroy: () => void;
}

export interface PropertyEngineApi {
  createBrickTextController: (opts: BrickTextOptions) => BrickTextController | null;
}

declare global {
  interface Window {
    PropertyEngine?: PropertyEngineApi;
  }
}
