import { NextResponse } from "next/server";
import { getRepository } from "@/lib/datos";

export async function GET() {
  const inicio = performance.now();
  const base = {
    version: process.env.VERCEL_GIT_COMMIT_SHA ?? "local",
    entorno: process.env.VERCEL_ENV ?? "development",
    timestamp: new Date().toISOString(),
  };

  try {
    await getRepository().listBusinesses();
    const latenciaMs = Math.round(performance.now() - inicio);

    return NextResponse.json(
      {
        status: "ok",
        ...base,
        latenciaMs,
        dependencias: {
          datos: "ok",
        },
      },
      { status: 200 }
    );
  } catch (error) {
    const latenciaMs = Math.round(performance.now() - inicio);
    const log = {
      level: "error",
      route: "/api/health",
      dependencia: "datos",
      latenciaMs,
      timestamp: base.timestamp,
      error: error instanceof Error ? error.message : String(error),
    };

    console.error(JSON.stringify(log));

    return NextResponse.json(
      {
        status: "degradado",
        ...base,
        latenciaMs,
        dependencias: {
          datos: "error",
        },
      },
      { status: 503 }
    );
  }
}