"use client";

import { Badge } from "./ui/badge";
import Link from "next/link";

export default function NewsTopics({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-2 mt-6">
      {tags.map((t) => (
        <Link key={t} href={`/news?topic=${encodeURIComponent(t)}`}>
          <Badge variant="outline" className="rounded text-base cursor-pointer">
            {t.replace(/-/g, " ")}
          </Badge>
        </Link>
      ))}
    </div>
  );
}
