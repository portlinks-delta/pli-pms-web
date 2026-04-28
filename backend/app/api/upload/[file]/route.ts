import path from "path";
import fs from "fs";
import mime from "mime-types";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  try {
    const { file } = await params;
    const filePath = path.join(process.cwd(), "uploads/assets", file);

    if (!fs.existsSync(filePath)) {
      return new Response("File Not Found", { status: 404 });
    }

    const mimeType = mime.lookup(filePath) || "application/octet-stream";
    const fileBuffer = fs.readFileSync(filePath);

    return new Response(fileBuffer, {
      headers: {
        "Content-Type": mimeType as string,
        "Cache-Control": "public, max-age=31536000",
      },
    });
  } catch (error) {
    console.error(error);
    return new Response("Server Error", { status: 500 });
  }
}
