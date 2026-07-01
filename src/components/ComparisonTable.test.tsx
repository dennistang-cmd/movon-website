import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ComparisonTable } from "./ComparisonTable";

describe("ComparisonTable", () => {
  it("renders the heading", () => {
    render(<ComparisonTable />);
    expect(screen.getByText(/berbanding Credit Term/i)).toBeInTheDocument();
  });

  it("renders all five comparison rows", () => {
    render(<ComparisonTable />);
    expect(screen.getByText("Jenis Syarikat")).toBeInTheDocument();
    expect(screen.getByText("Faedah / Interest")).toBeInTheDocument();
    expect(screen.getByText("Nilai & Penjimatan")).toBeInTheDocument();
    expect(screen.getByText("Syarat Suri Rumah")).toBeInTheDocument();
    expect(screen.getByText("Dokumen Diperlukan")).toBeInTheDocument();
  });
});
