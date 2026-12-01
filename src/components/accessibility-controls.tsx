"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { MdAccessibilityNew } from "react-icons/md";

const storageKey = "ac-actions-map-accessibility";
const preferenceEvent = "ac-actions-map-accessibility-change";
const defaults = {
  text: "100",
  contrast: false,
  spacing: false,
  links: false,
  motion: false,
};
const textSizes = ["100", "125", "150", "175", "200"];
const defaultSnapshot = JSON.stringify(defaults);
let unsavedSnapshot: string | undefined;

function readSnapshot() {
  if (unsavedSnapshot !== undefined) return unsavedSnapshot;
  try {
    return localStorage.getItem(storageKey) ?? defaultSnapshot;
  } catch {
    return defaultSnapshot;
  }
}

function subscribe(onChange: () => void) {
  function sync(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) onChange();
  }
  window.addEventListener("storage", sync);
  window.addEventListener(preferenceEvent, onChange);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener(preferenceEvent, onChange);
  };
}

function parsePreferences(snapshot: string): typeof defaults {
  if (snapshot.length > 256) return defaults;
  try {
    const values: Partial<typeof defaults> | null = JSON.parse(snapshot);
    if (!values) return defaults;
    return {
      text: textSizes.find((size) => size === values.text) ?? defaults.text,
      contrast: values.contrast === true,
      spacing: values.spacing === true,
      links: values.links === true,
      motion: values.motion === true,
    };
  } catch {
    return defaults;
  }
}

function savePreferences(values: typeof defaults) {
  const snapshot = JSON.stringify(values);
  try {
    localStorage.setItem(storageKey, snapshot);
    unsavedSnapshot = undefined;
  } catch {
    // The controls also work for this visit when browser storage is blocked.
    unsavedSnapshot = snapshot;
  }
  window.dispatchEvent(new Event(preferenceEvent));
}

const toggles = [
  ["contrast", "Alto contraste"],
  ["spacing", "Espaçar texto"],
  ["links", "Destacar links"],
  ["motion", "Reduzir movimento"],
] as const;

export function AccessibilityControls() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const snapshot = useSyncExternalStore(
    subscribe,
    readSnapshot,
    () => defaultSnapshot,
  );
  const preferences = parsePreferences(snapshot);

  useEffect(() => {
    const values = parsePreferences(snapshot);
    const root = document.documentElement;
    root.style.setProperty("--accessibility-text-size", `${values.text}%`);
    for (const [key] of toggles) {
      root.toggleAttribute(`data-a11y-${key}`, values[key]);
    }
    return () => {
      root.style.removeProperty("--accessibility-text-size");
      for (const [key] of toggles) root.removeAttribute(`data-a11y-${key}`);
    };
  }, [snapshot]);

  useEffect(() => {
    let frame = 0;
    function keepFocusVisible(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement) || target === trigger.current)
        return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (
          !trigger.current ||
          target !== document.activeElement ||
          !target.matches(":focus-visible") ||
          target.closest('[role="dialog"], dialog')
        )
          return;
        const control = target.getBoundingClientRect();
        const launcher = trigger.current.getBoundingClientRect();
        if (
          control.right > launcher.left &&
          control.left < launcher.right &&
          control.bottom > launcher.top &&
          control.top < launcher.bottom
        ) {
          target.scrollIntoView({ block: "center", inline: "nearest" });
        }
      });
    }
    document.addEventListener("focusin", keepFocusVisible);
    return () => {
      document.removeEventListener("focusin", keepFocusVisible);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="accessibility-controls">
      <button
        ref={trigger}
        type="button"
        className="accessibility-trigger"
        aria-label="Acessibilidade"
        title="Acessibilidade"
        aria-haspopup="dialog"
        aria-controls="accessibility-dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <MdAccessibilityNew aria-hidden="true" focusable="false" />
      </button>
      <dialog
        ref={dialog}
        id="accessibility-dialog"
        className="accessibility-dialog"
        aria-labelledby="accessibility-title"
        onClose={() => trigger.current?.focus({ preventScroll: true })}
      >
        <div className="accessibility-heading">
          <h2 id="accessibility-title">Acessibilidade</h2>
          <button type="button" onClick={() => dialog.current?.close()}>
            Fechar
          </button>
        </div>
        <div className="accessibility-options">
          <fieldset>
            <legend>Preferências de visualização</legend>
            <label className="accessibility-text-size">
              Tamanho do texto
              <select
                value={preferences.text}
                onChange={(event) =>
                  savePreferences({ ...preferences, text: event.target.value })
                }
              >
                {textSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}%
                  </option>
                ))}
              </select>
            </label>
            {toggles.map(([key, label]) => (
              <label key={key} className="accessibility-option">
                <input
                  type="checkbox"
                  checked={preferences[key]}
                  onChange={(event) =>
                    savePreferences({
                      ...preferences,
                      [key]: event.target.checked,
                    })
                  }
                />
                {label}
              </label>
            ))}
          </fieldset>
          <button type="button" onClick={() => savePreferences(defaults)}>
            Restaurar padrões
          </button>
        </div>
      </dialog>
    </div>
  );
}
