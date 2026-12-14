import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("es un interruptor con su nombre y su estado", () => {
    render(<Switch checked={false} onChange={() => {}} label="Vibrar al acercarme a un radar" />);
    const sw = screen.getByRole("switch", { name: "Vibrar al acercarme a un radar" });
    expect(sw).toHaveAttribute("aria-checked", "false");
  });

  it("al tocarlo pide el valor contrario", () => {
    const onChange = vi.fn();
    render(<Switch checked onChange={onChange} label="Vibrar" />);
    fireEvent.click(screen.getByRole("switch"));
    expect(onChange).toHaveBeenCalledWith(false);
  });
});
