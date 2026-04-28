import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import AuthorModel from "@/models/author";
import { getSession } from "@/lib/getSession";
import { authorSchema } from "@/lib/validation/author.schema";
import { validateForm } from "@/lib/validation/validate";
import { verifySignature } from "@/lib/verifySignature";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Please login to continue!" },
        { status: 401 },
      );
    }
    if (session?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { authorUsername, name, about, image } = await req.json();

    const { success, errors } = validateForm(authorSchema, {
      authorUsername,
      name,
      about,
      image,
    });

    if (!success) {
      return NextResponse.json(errors, { status: 400 });
    }

    const payload = { authorUsername, name, about, image };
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
    const foundAuthor = await AuthorModel.findOne({
      authorUsername: authorUsername,
    });

    if (foundAuthor)
      return NextResponse.json(
        { error: "Author already exists" },
        { status: 409 },
      );
    const doc = await AuthorModel.create({
      authorUsername: authorUsername,
      name: name ?? "",
      about: about ?? "",
      image: image ? image : `/asstes/avatar.png`,
    });
    return NextResponse.json(
      { message: "Author Registered successfully", doc },
      { status: 201 },
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    await dbConnect();

    const foundAuthor = await AuthorModel.find().sort({ createdAt: -1 });

    return NextResponse.json(foundAuthor, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
