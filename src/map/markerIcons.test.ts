import { describe, expect, it } from "vitest";
import { chargeStopIcon, radarIcon, stationIcon } from "./markerIcons";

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

describe("radarIcon", () => {
  it("lleva la velocidad máxima al lado de la cámara", () => {
    expect(html(radarIcon(90))).toMatch(/<svg.*radarMax.*>90</);
  });

  it("de lejos, o sin dato de la máxima, va solo la cámara", () => {
    expect(html(radarIcon(90, true))).not.toContain("radarMax");
    expect(html(radarIcon(null))).not.toContain("radarMax");
    expect(html(radarIcon(null))).toContain("<svg");
  });
});

describe("chargeStopIcon", () => {
  it("lleva el número de la lista, o los dos si se para dos veces en el mismo lugar", () => {
    expect(html(chargeStopIcon([2]))).toContain(">2<");
    expect(html(chargeStopIcon([1, 3]))).toContain(">1, 3<");
  });
});
