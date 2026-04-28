"use client";

import DOMPurify from "isomorphic-dompurify";
import parse from "html-react-parser";
import { trackAdClick } from "@/lib/trackAdClick";
import { Button } from "./ui/button";
import { useAdView } from "@/hooks/useAdView";

interface Props {
  htmlContent: string;
  ads?: any[];
}

export default function DisplayQuillContent({ htmlContent, ads = [] }: Props) {
  const cleanHTML = DOMPurify.sanitize(htmlContent, {
    ALLOWED_TAGS: [
      "p",
      "br",
      "strong",
      "em",
      "u",
      "s",
      "a",
      "ol",
      "ul",
      "li",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "blockquote",
      "code",
      "pre",
      "img",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
      "span",
      "div",
      "iframe",
      "embed",
      "video",
    ],
    ALLOWED_ATTR: ["href", "target", "rel", "src", "alt", "class", "style"],
  });

  // split paragraphs
  const blocks = cleanHTML.split("</p>");

  const content: React.ReactNode[] = [];

  blocks.forEach((block, index) => {
    if (!block.trim()) return;

    content.push(<div key={`content-${index}`}>{parse(block + "</p>")}</div>);

    if (ads.length > 0 && (index + 1) % 8 === 0) {
      // every 5 paragraphs
      const ad = ads[index % ads.length];
      const ref = useAdView(ad._id, ad.text);

      content.push(
        <a
          key={`ad-${index}`}
          onClick={() => trackAdClick(ad._id, ad.text)}
          href={ad.ctaUrl || "#"}
          target="_blank"
          rel="noopener noreferrer"
          ref={ref as any}
          className=" w-52 mx-auto flex flex-col  w- justify-between items-center gap-4 my-8 hover:shadow-md transition-shadow"
        >
          <div className="">
            <img
              src={`/api/upload/${ad.images?.[0]}`}
              className="text-blue-600 hover:underline text-xs truncate  block aspect-video object-cover"
            />
            <div className="p-2">
              <h2 className="font-semibold text-lg">{ad.text}</h2>
              <p className="text-sm text-muted-foreground">{ad.description}</p>
            </div>
          </div>

          <Button className="w-full" size={"sm"}>
            {ad.cta}
          </Button>
        </a>,
      );
    }
  });

  return (
    <div className="ql-editor prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-p:text-base prose-a:underline prose-a:text-blue-700 prose-stone dark:prose-invert mx-auto max-w-5xl">
      {content}
    </div>
  );
}
