import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LeadForm } from "./LeadForm";

describe("LeadForm", () => {
  let openSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
  });

  afterEach(() => {
    openSpy.mockRestore();
  });

  it("renders every required field", () => {
    render(<LeadForm whatsappNumber="60176868123" />);
    expect(screen.getByLabelText(/Nama Penuh/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nombor Telefon/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Alamat Pemasangan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/I'm interested in/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Emergency Contact Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Emergency Contact Phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Relationship/i)).toBeInTheDocument();
  });

  it("shows a validation error and does not open WhatsApp on empty submit", async () => {
    const user = userEvent.setup();
    render(<LeadForm whatsappNumber="60176868123" />);
    await user.click(screen.getByRole("button", { name: /Hantar Permohonan/i }));
    expect(await screen.findAllByText(/required/i)).not.toHaveLength(0);
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("blocks submit when customer and emergency phone are identical", async () => {
    const user = userEvent.setup();
    render(<LeadForm whatsappNumber="60176868123" />);
    await user.type(screen.getByLabelText(/Nama Penuh/i), "Ali bin Abu");
    await user.type(screen.getByLabelText(/Nombor Telefon/i), "60123456789");
    await user.type(screen.getByLabelText(/^Email/i), "ali@example.com");
    await user.type(screen.getByLabelText(/Alamat Pemasangan/i), "123 Jalan Test");
    const productSelect = screen.getByLabelText(
      /I'm interested in/i
    ) as HTMLSelectElement;
    await user.selectOptions(productSelect, productSelect.options[1]);
    await user.type(screen.getByLabelText(/Emergency Contact Name/i), "Siti");
    await user.type(screen.getByLabelText(/Emergency Contact Phone/i), "60123456789");
    await user.type(screen.getByLabelText(/Relationship/i), "Sister");
    await user.click(screen.getByRole("button", { name: /Hantar Permohonan/i }));
    expect(await screen.findByText(/cannot be the same/i)).toBeInTheDocument();
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("opens WhatsApp with the agent's number on valid submit", async () => {
    const user = userEvent.setup();
    render(<LeadForm whatsappNumber="60176868123" />);
    await user.type(screen.getByLabelText(/Nama Penuh/i), "Ali bin Abu");
    await user.type(screen.getByLabelText(/Nombor Telefon/i), "60123456789");
    await user.type(screen.getByLabelText(/^Email/i), "ali@example.com");
    await user.type(screen.getByLabelText(/Alamat Pemasangan/i), "123 Jalan Test");
    const productSelect = screen.getByLabelText(
      /I'm interested in/i
    ) as HTMLSelectElement;
    await user.selectOptions(productSelect, productSelect.options[1]);
    await user.type(screen.getByLabelText(/Emergency Contact Name/i), "Siti");
    await user.type(screen.getByLabelText(/Emergency Contact Phone/i), "60129876543");
    await user.type(screen.getByLabelText(/Relationship/i), "Sister");
    await user.click(screen.getByRole("button", { name: /Hantar Permohonan/i }));
    expect(openSpy).toHaveBeenCalledWith(
      expect.stringContaining("https://wa.me/60176868123?text="),
      "_blank"
    );
  });

  it("lists every real product from the content index, grouped by collection", () => {
    render(<LeadForm whatsappNumber="60176868123" />);
    const select = screen.getByLabelText(/I'm interested in/i);
    const options = within(select).getAllByRole("option").map((o) => o.textContent);
    expect(options).toContain("MOVON SnowMate 1.0HP (V Series)");
    expect(options).toContain("MoveMate");
    expect(options).toContain("Milux Esthétique Chimney Hood (MHC-S9499V)");
    expect(options.length).toBe(23); // 22 products + the placeholder "Select one..."
  });
});
