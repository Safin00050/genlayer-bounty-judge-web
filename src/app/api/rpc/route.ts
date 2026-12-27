import { NextRequest, NextResponse } from "next/server";

const STUDIO_RPC_URL = "https://studio.genlayer.com/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const upstream = await fetch(STUDIO_RPC_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body,
      cache: "no-store",
    });

    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upstream RPC request failed";
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32603,
          message,
        },
      },
      { status: 502 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: "ok",
    network: "GenLayer Studionet",
    chainId: 61999,
    upstream: STUDIO_RPC_URL,
  });
}
