import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";

const channel = process.env.UPSTASH_REDIS_CHANNEL ?? "reply-metrics";
const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN
      })
    : null;

export async function POST(req: Request) {
  if (!redis) {
    return NextResponse.json(
      { error: "Missing Upstash env vars" },
      { status: 500 }
    );
  }

  const body = await req.json();
  await redis.publish(channel, JSON.stringify(body));

  return NextResponse.json({ ok: true });
}

