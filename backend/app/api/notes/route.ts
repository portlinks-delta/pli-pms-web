import "@/models";
import { getSession } from "@/lib/getSession";
import notes from "@/models/notes";
import { NextResponse } from "next/dist/server/web/spec-extension/response";
import { verifySignature } from "@/lib/verifySignature";

export async function GET() {
  try {
    const session = await getSession();

    const allNotes = await notes
      .find({ user: session?.userId })
      .sort({ createdAt: -1 })
      .populate("news", "slug");

    const cleanNotes = allNotes.map((note) => ({
      _id: note._id,
      note: note.note,
      user: note.user,
      news: note.news,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    }));

    return new Response(JSON.stringify(cleanNotes), { status: 200 });
  } catch (error) {
    return new Response(`Internal Server Error: ${error}`, { status: 500 });
  }
}
export async function POST(req: Request) {
  try {
    const { note, userId, news } = await req.json();

    const newsId = Array.isArray(news) ? news[0] : news;

    if (!newsId) {
      return new Response(JSON.stringify({ error: "News ID is required" }), {
        status: 400,
      });
    }

    const payload = {
      note,
      user: userId,
      news: newsId,
    };

    const signature = req.headers.get("x-signature");
    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }

    const isValidSignature = verifySignature(payload, signature);
    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const newNote = await notes.create({
      note,
      user: userId,
      news: newsId,
    });

    if (!newNote) {
      return new Response(JSON.stringify({ error: "Failed to create note" }), {
        status: 400,
      });
    }

    return new Response(
      JSON.stringify({
        _id: newNote._id,
        note: newNote.note,
        user: newNote.user,
        news: newNote.news,
        createdAt: newNote.createdAt,
        updatedAt: newNote.updatedAt,
      }),
      { status: 201 },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: `Internal Server Error: ${error}` }),
      { status: 500 },
    );
  }
}
