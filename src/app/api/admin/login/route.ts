import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  isAdminAuthenticated,
  isAdminConfigured,
  verifyAdminCredentials,
} from "@/lib/auth";

// Brute-force protection: max 5 failed login attempts per 15 minutes per IP
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const failedAttemptsByIp = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}

function isLoginRateLimited(ip: string): boolean {
  const now = Date.now();
  if (failedAttemptsByIp.size > 1000) {
    for (const [key, list] of failedAttemptsByIp) {
      const fresh = list.filter((t) => now - t < LOGIN_WINDOW_MS);
      if (fresh.length === 0) failedAttemptsByIp.delete(key);
      else failedAttemptsByIp.set(key, fresh);
    }
  }
  const recent = (failedAttemptsByIp.get(ip) || []).filter(
    (t) => now - t < LOGIN_WINDOW_MS
  );
  if (recent.length === 0) {
    failedAttemptsByIp.delete(ip);
    return false;
  }
  failedAttemptsByIp.set(ip, recent);
  return recent.length >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const recent = (failedAttemptsByIp.get(ip) || []).filter(
    (t) => now - t < LOGIN_WINDOW_MS
  );
  recent.push(now);
  failedAttemptsByIp.set(ip, recent);
}

export async function GET() {
  const configured = isAdminConfigured();
  const authenticated = configured ? await isAdminAuthenticated() : false;
  return NextResponse.json({ authenticated, configured });
}

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Админ-панель не настроена. Задайте ADMIN_USERNAME, ADMIN_PASSWORD и ADMIN_SESSION_SECRET (от 16 символов) в переменных окружения.",
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  if (isLoginRateLimited(ip)) {
    return NextResponse.json(
      {
        error:
          "Слишком много неудачных попыток входа. Попробуйте снова через 15 минут.",
      },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { username?: string; password?: string };
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!verifyAdminCredentials(username, password)) {
      recordFailedAttempt(ip);
      return NextResponse.json(
        { error: "Неверный логин или пароль" },
        { status: 401 }
      );
    }

    failedAttemptsByIp.delete(ip);
    const token = createSessionToken(username);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Ошибка авторизации" }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
