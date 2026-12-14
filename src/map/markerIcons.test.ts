import { describe, expect, it } from "vitest";
import { stationIcon } from "./markerIcons";

const html = (icon: ReturnType<typeof stationIcon>) => String(icon.options.html ?? "");

describe("stationIcon", () => {
  it("no dibuja insignia sin estado en vivo", () => {
    expect(html(stationIcon(false))).not.toContain("badge");
    expect(html(stationIcon(true, null))).not.toContain("badge");
  });

  it("no dibuja insignia cuando el estado es desconocido", () => {
    expect(html(stationIcon(false, "desconocido"))).not.toContain("badge");
  });

  it("dibuja la insignia del estado cuando hay dato", () => {
    expect(html(stationIcon(false, "disponible"))).toMatch(/badge.*badgeDisponible/);
    expect(html(stationIcon(true, "ocupado"))).toMatch(/badge.*badgeOcupado/);
    expect(html(stationIcon(false, "fuera_de_servicio"))).toMatch(/badge.*badgeFuera/);
  });

  it("la red se distingue por la forma: la privada lleva su clase", () => {
    expect(html(stationIcon(true))).toContain("stationPrivada");
    expect(html(stationIcon(false))).not.toContain("stationPrivada");
  });
});
