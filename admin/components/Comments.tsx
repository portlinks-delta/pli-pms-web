"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { toast } from "sonner";
import { MessageCircle, Heart, MoreHorizontal } from "lucide-react";
import { format } from "date-fns";
import { generateSignature } from "@/lib/signature";

export interface CommentUser {
  _id: string;
  name: string;
  email: string;
}

export interface Comment {
  _id: string;
  comment: string;
  createdAt: string;
  updatedAt?: string;
  userId: CommentUser;
  newsId: string;
}

export interface CommentsProps {
  initialComments: Comment[];
  newsId: string;
  userId: string;
  targetType: string;
}

const Comments = ({
  newsId,
  userId,
  initialComments = [],
  targetType,
}: CommentsProps) => {
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [loading, setLoading] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      setLoading(true);
      const payload = { comment, newsId, userId, targetType };
      const signature = generateSignature(payload);

      const res = await fetch(`/api/comments`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({ comment, newsId, userId, targetType }),
      });
      const data = await res.json();
      if (!res.ok) return toast.error(data.error);

      toast.success("Comment posted!");
      setComment("");

      if (data.newComment) {
        setComments([data.newComment, ...comments]);
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="my-12 w-full max-w-5xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <MessageCircle className="h-6 w-6" />
        <h2 className="text-2xl font-bold">Comments</h2>
        {comments.length > 0 && (
          <span className="text-sm text-muted-foreground">
            ({comments.length})
          </span>
        )}
      </div>
      <div className="mb-8">
        <div className="flex gap-3 items-start">
          <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold shrink-0">
            {getInitials(comments.length > 0 ? comments[0].userId.name : "U")}
          </div>
          <div className="flex-1">
            <Input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts..."
              className="w-full"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handlePostComment(e);
                }
              }}
            />
            <div className="flex justify-end mt-2">
              <Button
                onClick={handlePostComment}
                disabled={!comment.trim() || loading}
              >
                Post
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {comments?.map((commentItem) => (
          <div key={commentItem._id} className="group">
            <div className="flex gap-3 items-start">
              <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-semibold shrink-0">
                {getInitials(commentItem.userId.name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-foreground">
                    {commentItem.userId.name}
                  </span>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-sm text-muted-foreground">
                    {format(
                      new Date(commentItem.createdAt),
                      "h:mm a, MMM dd, yyyy ",
                    )}
                  </span>
                </div>

                <p className="mt-1 text-foreground leading-relaxed wrap-break-word">
                  {commentItem.comment}
                </p>
              </div>

              <Button variant={`link`}>
                <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {comments.length === 0 && (
        <div className="text-center py-12">
          <MessageCircle className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-muted-foreground">
            No comments yet. Be the first to share your thoughts!
          </p>
        </div>
      )}
    </section>
  );
};

export default Comments;
