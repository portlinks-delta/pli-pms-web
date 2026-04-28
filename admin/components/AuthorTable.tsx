"use client";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MdDelete } from "react-icons/md";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import EditAuthorDialog from "./EditAuthorDialog";
import { API_URL } from "@/constants/url";

export default function AuthorsTable({ authors }: any) {
  const router = useRouter();

  const handleDelete = async (id: string) => {
    const res = await fetch(`${API_URL}/api/author/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();
    if (!res.ok) return toast.error(data.error);

    toast.success("Author deleted");
    router.refresh();
  };

  return (
    <Table className="w-full mt-6">
      <TableHeader>
        <TableRow>
          <TableHead>#</TableHead>
          <TableHead>Username</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>About</TableHead>
          <TableHead>Image</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody className="w-full">
        {authors.map((author: any, i: number) => (
          <TableRow key={author._id}>
            <TableCell>{i + 1}</TableCell>
            <TableCell>{author.authorUsername}</TableCell>
            <TableCell>{author.name}</TableCell>
            <TableCell>{author.about}</TableCell>
            <TableCell>
              <img src={author.image} className="w-10 rounded-full" />
            </TableCell>
            <TableCell className="text-right space-x-2">
              <EditAuthorDialog author={author} />
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleDelete(author._id)}
              >
                <MdDelete />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
