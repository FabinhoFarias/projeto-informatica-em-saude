"use client";

import { useEffect } from "react";

export function LegacyTokenCleanup() {
  useEffect(() => {
    try {
      localStorage.removeItem("vigia.accessToken");
    } catch {
      // Armazenamento pode estar bloqueado pelo navegador; a sessão não depende dele.
    }
  }, []);

  return null;
}
