import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getSession } from "@/lib/getSession";
import mime from "mime-types";

export async function POST(req: Request) {
  try {
    /* ======================
   AUTH CHECK
 ====================== */

    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        {
          error: "Please Login",
        },
        { status: 401 },
      );
    }

    if (session.role !== "admin" && session.role !== "superadmin") {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        { status: 403 },
      );
    }

    /* ======================
   READ FILE
 ====================== */

    const formData = await req.formData();

    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        {
          error: "No file uploaded",
        },
        { status: 400 },
      );
    }

    /* ======================
   CREATE SAFE NAME
 ====================== */

    const ext = path.extname(file.name);

    const randomName = crypto.randomBytes(8).toString("hex");

    const fileName = `${file.name.replace(ext, "")}-${randomName}${ext}`;

    /* ======================
   PRIVATE FOLDER
 ====================== */

    const assetsDir = path.join(process.cwd(), "uploads/assets");

    if (!fs.existsSync(assetsDir)) {
      fs.mkdirSync(assetsDir, { recursive: true });
    }

    const filePath = path.join(assetsDir, fileName);

    /* ======================
   SAVE FILE
 ====================== */

    const buffer = Buffer.from(await file.arrayBuffer());

    fs.writeFileSync(filePath, buffer);

    return NextResponse.json(
      {
        success: true,
        fileName,
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("UPLOAD ERROR:", error);

    return NextResponse.json(
      {
        error: "Upload Failed",
      },
      { status: 500 },
    );
  }
}
