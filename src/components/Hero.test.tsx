import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Hero } from "./Hero";

describe("Hero", () => {
  it("renders the headline", () => {
    render(<Hero />);
    expect(screen.getByText(/Hidup Premium\./i)).toBeInTheDocument();
    expect(screen.getByText(/Bayar Minimal\./i)).toBeInTheDocument();
  });

  it("renders both primary CTAs", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: /Koleksi Produk/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Promosi Terkini/i })).toBeInTheDocument();
  });

  it("renders the three trust chips", () => {
    render(<Hero />);
    expect(screen.getByText(/Servis Percuma/i)).toBeInTheDocument();
    expect(screen.getByText(/Lulus Mudah/i)).toBeInTheDocument();
    expect(screen.getByText(/Tanpa Deposit/i)).toBeInTheDocument();
  });
});
