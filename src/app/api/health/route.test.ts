import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as datosModule from "@/lib/datos";
import { GET } from "./route";

describe("GET /api/health", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("retorna 200 y dependencias.datos en ok cuando listBusinesses responde bien", async () => {
    const listBusinessesMock = vi.fn().mockResolvedValue([]);
    vi.spyOn(datosModule, "getRepository").mockReturnValue({
      listBusinesses: listBusinessesMock,
    } as unknown as ReturnType<typeof datosModule.getRepository>);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(listBusinessesMock).toHaveBeenCalledTimes(1);
    expect(body.status).toBe("ok");
    expect(body.dependencias).toEqual({ datos: "ok" });
    expect(typeof body.latenciaMs).toBe("number");
  });

  it("retorna 503, dependencias.datos en error y registra log estructurado cuando listBusinesses falla", async () => {
    const listBusinessesMock = vi
      .fn()
      .mockRejectedValue(new Error("Fallo de conexión a datos"));
    vi.spyOn(datosModule, "getRepository").mockReturnValue({
      listBusinesses: listBusinessesMock,
    } as unknown as ReturnType<typeof datosModule.getRepository>);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.status).toBe("degradado");
    expect(body.dependencias).toEqual({ datos: "error" });
    expect(typeof body.latenciaMs).toBe("number");
    expect(errorSpy).toHaveBeenCalledTimes(1);

    const logArg = errorSpy.mock.calls[0][0];
    expect(typeof logArg).toBe("string");
    expect(() => JSON.parse(String(logArg))).not.toThrow();
  });
});