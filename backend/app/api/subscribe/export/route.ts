import "@/models";
import dbConnect from "@/lib/mongodb";
import SubscriberModel from "@/models/subscriber";
import { formatDate } from "date-fns";
import * as XLSX from "xlsx";

export async function GET() {
  await dbConnect();

  const subscribers = await SubscriberModel.find()
    .sort({ createdAt: -1 })
    .populate("authorInterst");

  const data = subscribers.map((s) => ({
    Name: s.name,
    Phone: s.phone,
    Email: s.email,
    Status: s.status,
    Interests: s.interests.join(", "),
    "Author Interests": s.authorInterst?.name,
    "Subscribed At": formatDate(s.createdAt, "dd MMM yyyy, hh:mm a"),
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Subscribers");

  const buffer = XLSX.write(workbook, {
    type: "buffer",
    bookType: "xlsx",
  });

  return new Response(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="newsletter-subscribers.xlsx"',
    },
  });
}
