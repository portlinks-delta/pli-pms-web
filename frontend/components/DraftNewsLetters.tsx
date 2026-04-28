import { BsThreeDotsVertical } from "react-icons/bs";
import { Badge } from "./ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { VscSend } from "react-icons/vsc";

const DraftNewsLetters = () => {
  const getDrafts = async () => {
    const res = await fetch("/api/newsletter/draft");
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to load drafts");
    }
    return data;
  };
  const { data, isLoading, error } = useQuery({
    queryKey: ["drafts"],
    queryFn: async () => await getDrafts(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Loading drafts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-destructive text-center my-10">
        Error loading drafts: {(error as Error).message}
      </p>
    );
  }

  return (
    <section>
      <h1 className="text-2xl font-semibold mb-8">Drafts</h1>
      {data?.newsLetter?.map(
        (draft: { subject: string; content: string; _id: string }) => (
          <div
            key={draft.subject}
            className="border relative flex justify-between cursor-pointer border-border my-5 rounded p-4 space-y-4"
          >
            <div className="flex flex-col gap-4">
              <Badge
                className="self-start bg-blue-400 border-blue-300 text-black"
                variant="outline"
              >
                Draft
              </Badge>
              <h2 className="">{draft.subject}</h2>
              <div
                className="prose dark:text-muted-foreground dark:prose-h1:text-muted-foreground max-w-none"
                dangerouslySetInnerHTML={{ __html: draft.content }}
              />
            </div>
            <div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <BsThreeDotsVertical size={20} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Menu</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-blue-400" asChild>
                    <Link href={`/dashboard/newsletter/${draft._id}/edit`}>
                      Edit
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem variant="destructive">
                    Delete
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-green-400 hover:text-green-400">
                    Send <VscSend className="text-green-400" />
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ),
      )}
    </section>
  );
};

export default DraftNewsLetters;
