import { useCallback, useRef } from "react";

// Spam trap: a text input hidden from people (off-screen, not focusable,
// hidden from screen readers) that simple bots fill in. The server silently
// discards any submission where it has a value.
export function useHoneypot() {
  const ref = useRef<HTMLInputElement>(null);
  const getValue = useCallback(() => ref.current?.value ?? "", []);
  const field = (
    <div
      aria-hidden="true"
      style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}
    >
      <label>
        Website (leave blank)
        <input ref={ref} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
  return { field, getValue };
}
