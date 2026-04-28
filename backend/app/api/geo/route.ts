export async function GET(req: Request) {
  try {
    const country = req.headers.get("CF-IPCountry") || "IN";
    return new Response(JSON.stringify({ country }), { status: 200 });
  } catch (error) {
    return new Response(`Internal Server Error: ${error}`, { status: 500 });
  }
}
