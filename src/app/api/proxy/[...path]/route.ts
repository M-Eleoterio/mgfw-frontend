import { NextResponse } from "next/server"

function apiBaseUrl() {
  const value = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")
  if (!value) {
    throw new Error("NEXT_PUBLIC_API_URL não configurada")
  }
  return value
}

function buildTargetUrl(path: string[], request: Request) {
  const url = new URL(request.url)
  const query = url.search
  return `${apiBaseUrl()}/${path.join("/")}${query}`
}

async function forward(request: Request, path: string[]) {
  const method = request.method.toUpperCase()
  const headers = new Headers()
  const authorization = request.headers.get("authorization")
  const contentType = request.headers.get("content-type")
  const rawBody = method === "GET" || method === "HEAD" ? "" : await request.text()

  if (authorization) {
    headers.set("authorization", authorization)
  }

  if (contentType) {
    headers.set("content-type", contentType)
  }

  const response = await fetch(buildTargetUrl(path, request), {
    method,
    headers,
    body: rawBody || undefined,
    cache: "no-store",
  })

  const responseHeaders = new Headers()
  const responseType = response.headers.get("content-type")

  if (responseType) {
    responseHeaders.set("content-type", responseType)
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  })
}

export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params
  return forward(request, path)
}

export async function POST(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params
  return forward(request, path)
}

export async function PUT(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params
  return forward(request, path)
}

export async function PATCH(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params
  return forward(request, path)
}

export async function DELETE(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params
  return forward(request, path)
}

export async function OPTIONS() {
  return NextResponse.json(null, { status: 204 })
}
