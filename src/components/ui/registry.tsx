"use client";
// Injeta as regras do styled-components no HTML renderizado pelo servidor.
import { useState, type ReactNode } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { ServerStyleSheet, StyleSheetManager } from "styled-components";
export function Registry({ children }: { children: ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet());
  useServerInsertedHTML(() => {
    const tags = sheet.getStyleElement();
    sheet.instance.clearTag();
    return <>{tags}</>;
  });
  return typeof window === "undefined" ? (
    <StyleSheetManager sheet={sheet.instance}>{children}</StyleSheetManager>
  ) : (
    children
  );
}
