export const config = { path: "/health" };

export default function health(request) {
  if (request.method !== "GET") {
    return new Response(null, { status: 405, headers: { Allow: "GET" } });
  }
  return Response.json({ status: "ok" });
}
