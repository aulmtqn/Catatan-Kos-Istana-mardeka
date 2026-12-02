import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  verifyCredentials,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      username?: unknown;
      password?: unknown;
    };

    const username = typeof body.username === "string" ? body.username : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username.trim() || !password) {
      return NextResponse.json(
        { ok: false, error: "Username dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const result = await verifyCredentials(username, password);
    if (!result.valid) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Username atau kata sandi salah. Periksa kembali dan coba lagi.",
        },
        { status: 401 }
      );
    }

    const token = await createSessionToken(result.username);
    const isHttps =
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https";

    const response = NextResponse.json(
      { ok: true, user: { username: result.username } },
      { status: 200 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
      secure: isHttps,
    });

    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Permintaan masuk tidak dapat diproses." },
      { status: 400 }
    );
  }
}
