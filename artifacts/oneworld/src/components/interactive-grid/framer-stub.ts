// Minimal stand-in for Framer's editor-only APIs so the vendored Framer
// component runs in a plain React app. `addPropertyControls` registers
// controls in the Framer editor and is a no-op at runtime; `ControlType`
// is only referenced to build that (now ignored) control schema.
export function addPropertyControls(_component: unknown, _controls: unknown): void {}

export const ControlType: Record<string, string> = new Proxy(
  {},
  { get: (_target, prop) => String(prop) },
);
