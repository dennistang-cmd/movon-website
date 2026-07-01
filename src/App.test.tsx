import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App";

describe("App", () => {
  it("renders every section in the captured order", () => {
    render(<App />);
    const headings = screen.getAllByRole("heading", { level: 1 }).concat(
      screen.getAllByRole("heading", { level: 2 })
    );
    const text = headings.map((h) => h.textContent).join(" | ");

    const order = [
      "Hidup Premium",
      "Kenapa Pilih",
      "3 Koleksi MOVON",
      "Promosi Terkini",
      "Cara Tempahan Mudah",
      "berbanding Credit Term",
      "Berminat Untuk MOVON",
      "Penasihat Jualan Movon",
      "Jana Pendapatan Bersama MOVON",
      "About Movon",
    ];

    let lastIndex = -1;
    for (const label of order) {
      const idx = text.indexOf(label);
      expect(idx).toBeGreaterThan(-1);
      expect(idx).toBeGreaterThan(lastIndex);
      lastIndex = idx;
    }
  });
});
