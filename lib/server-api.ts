import { NextRequest, NextResponse } from "next/server";

type ProxyOptions = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  req: NextRequest;
  body?: unknown;
  isFormData?: boolean;
};

const getSetCookies = (response: Response) => {
  const headers = response.headers as Headers & {
    getSetCookie?: () => string[];
  };

  if (typeof headers.getSetCookie === "function") {
    return headers.getSetCookie();
  }

  const singleCookie = response.headers.get("set-cookie");
  return singleCookie ? [singleCookie] : [];
};

export const proxyToBackend = async ({ method, path, req, body, isFormData }: ProxyOptions) => {
  const backendApiUrl = process.env.BACKEND_API_URL;
  if (!backendApiUrl) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Server configuration error",
        },
      },
      { status: 500 },
    );
  }

  const headers = new Headers();
  headers.set("accept", "application/json");

  const cookieHeader = req.headers.get("cookie");
  if (cookieHeader) {
    headers.set("cookie", cookieHeader);
  }

  let requestBody: BodyInit | undefined;

  if (body !== undefined) {
    if (isFormData && body instanceof FormData) {
      requestBody = body;
    } else {
      headers.set("content-type", "application/json");
      requestBody = JSON.stringify(body);
    }
  }

  try {
    const backendResponse = await fetch(`${backendApiUrl}${path}`, {
      method,
      headers,
      body: requestBody,
      cache: "no-store",
    });

    const raw = await backendResponse.text();
    let data: unknown;

    if (raw) {
      try {
        data = JSON.parse(raw);
      } catch {
        data = {
          success: false,
          error: {
            message: "Invalid response from backend",
          },
        };
      }
    } else {
      data = {
        success: backendResponse.ok,
        data: {},
      };
    }

    const response = NextResponse.json(data, {
      status: backendResponse.status,
    });

    const setCookies = getSetCookies(backendResponse);

    for (const cookie of setCookies) {
      response.headers.append("set-cookie", cookie);
    }

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Backend service is unavailable",
        },
      },
      { status: 503 },
    );
  }
};
