// Minimal stand-in for Framer's editor-only APIs so vendored Framer components
// run in a plain React app. `addPropertyControls` registers controls in the
// Framer editor and is a no-op at runtime; `ControlType` is only referenced to
// build that (now ignored) control schema. `RenderTarget` lets components detect
// the Framer editor canvas — at runtime we always report a non-canvas target so
// scroll/appear behavior runs normally.
export function addPropertyControls(_component: unknown, _controls: unknown): void {}

export const ControlType: Record<string, string> = new Proxy(
  {},
  { get: (_target, prop) => String(prop) },
);

export const RenderTarget = {
  canvas: "CANVAS",
  export: "EXPORT",
  thumbnail: "THUMBNAIL",
  preview: "PREVIEW",
  current: (): string => "PREVIEW",
} as const;
