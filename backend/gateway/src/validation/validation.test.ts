import { describe, expect, it } from "vitest";
import { ApiError } from "../errors/apiError";
import { addressQuerySchema } from "./addressQuerySchema";
import { optimizeRequestSchema } from "./optimizeRequestSchema";
import { parseOrThrow } from "./parseOrThrow";
import { routeRequestSchema } from "./routeRequestSchema";

const start = { lat: 50.88, lng: 7.05 };

describe("routeRequestSchema", () => {
  it("nimmt gültige Anfrage", () => {
    expect(parseOrThrow(routeRequestSchema, { start, stops: [start] }).stops).toHaveLength(1);
  });
  it("lehnt leere, zu lange und kaputte Stopps ab", () => {
    expect(() => parseOrThrow(routeRequestSchema, { start, stops: [] })).toThrow(ApiError);
    const many = Array.from({ length: 51 }, () => start);
    expect(() => parseOrThrow(routeRequestSchema, { start, stops: many })).toThrow(ApiError);
    expect(() => parseOrThrow(routeRequestSchema, { start, stops: [{ lat: 91, lng: 0 }] })).toThrow();
    expect(() => parseOrThrow(routeRequestSchema, { start, stops: [{ lat: "1", lng: 0 }] })).toThrow();
  });
  it("lehnt unbekannte Felder ab und nennt nur Feldnamen", () => {
    try {
      parseOrThrow(routeRequestSchema, { start, stops: [start], extra: 1 });
      expect.unreachable();
    } catch (error) {
      expect((error as ApiError).status).toBe(400);
      expect((error as ApiError).message).toMatch(/^Ungültige Eingabe bei:/);
    }
  });
});

describe("optimizeRequestSchema", () => {
  const stops = [
    { id: "a", position: start },
    { id: "b", position: start },
  ];
  it("nimmt gültige Anfrage mit festem Stopp", () => {
    expect(parseOrThrow(optimizeRequestSchema, { start, stops, pinFirstStopId: "b" }).pinFirstStopId).toBe("b");
  });
  it("lehnt doppelte Ids und unbekannten festen Stopp ab", () => {
    expect(() => parseOrThrow(optimizeRequestSchema, { start, stops: [stops[0], stops[0]] })).toThrow();
    expect(() => parseOrThrow(optimizeRequestSchema, { start, stops, pinFirstStopId: "z" })).toThrow();
  });
});

describe("addressQuerySchema", () => {
  it("nimmt Text allein oder mit Position", () => {
    expect(parseOrThrow(addressQuerySchema, { q: " Köln " }).q).toBe("Köln");
    expect(parseOrThrow(addressQuerySchema, { q: "x", lat: "50.9", lng: "7.0" }).lat).toBe(50.9);
  });
  it("lehnt leeren Text, halbe und unmögliche Position ab", () => {
    expect(() => parseOrThrow(addressQuerySchema, { q: "  " })).toThrow();
    expect(() => parseOrThrow(addressQuerySchema, { q: "x", lat: "50" })).toThrow();
    expect(() => parseOrThrow(addressQuerySchema, { q: "x", lat: "200", lng: "7" })).toThrow();
    expect(() => parseOrThrow(addressQuerySchema, { q: "x", lat: "abc", lng: "7" })).toThrow();
  });
});
