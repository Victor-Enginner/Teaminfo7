"use client";

import { useEffect } from "react";

// Bloqueio cosmético de UI: direito botão e atalhos comuns de DevTools.
// Não é segurança e não impede outra ferramenta/dispositivo/navegador.
export function Shield() {
  useEffect(() => {
    const blockContextMenu = (event: Event) => event.preventDefault();

    const blockShortcuts = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const devtoolsShortcut =
        event.key === "F12" ||
        ((event.ctrlKey || event.metaKey) &&
          event.shiftKey &&
          ["i", "j", "c"].includes(key)) ||
        ((event.ctrlKey || event.metaKey) && key === "u");

      if (devtoolsShortcut) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    document.addEventListener("contextmenu", blockContextMenu);
    document.addEventListener("keydown", blockShortcuts, true);

    return () => {
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("keydown", blockShortcuts, true);
    };
  }, []);

  return null;
}