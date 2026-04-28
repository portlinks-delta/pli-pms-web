"use client";

import DOMPurify from "isomorphic-dompurify";

export default function DisplayQuillContent({
  htmlContent,
}: {
  htmlContent: string;
}) {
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

  return (
    <div
      className="ql-editor prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-p:text-base prose-a:underline prose-a:text-blue-700 prose-stone dark:prose-invert mx-auto max-w-5xl"
      dangerouslySetInnerHTML={{ __html: cleanHTML }}
    />
  );
}
