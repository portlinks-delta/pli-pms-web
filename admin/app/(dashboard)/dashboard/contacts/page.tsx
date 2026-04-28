"use client";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const Contacts = () => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      const res = await fetch("/api/contact");
      return res.json();
    },
  });

  const [search, setSearch] = useState("");

  const filteredContacts = data?.foundContact?.filter((contact: any) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      contact.name?.toLowerCase().includes(s) ||
      contact.email?.toLowerCase().includes(s) ||
      contact.phone?.toLowerCase().includes(s)
    );
  }) || [];

  return (
    <section className="container p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold">Contact Form Data</h1>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search name, email, phone..."
            className="pl-9 h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <Table className="w-full">
        <TableHeader>
          <TableRow className="bg-muted ">
            <TableHead className="font-medium">Name</TableHead>
            <TableHead className="font-medium">Phone</TableHead>
            <TableHead className="font-medium">Email</TableHead>
            <TableHead className="font-medium">Message</TableHead>
            <TableHead className="font-medium">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredContacts.map((contact: any) => (
              <TableRow key={contact._id} className="hover:bg-muted/50">
                <TableCell>{contact.name}</TableCell>
                <TableCell>{contact.phone}</TableCell>
                <TableCell>{contact.email}</TableCell>
                <TableCell className="whitespace-pre-wrap max-w-50">
                  {contact.message}
                </TableCell>
                <TableCell>
                  <button
                    onClick={async () => {
                      const res = await fetch("/api/contact", {
                        method: "DELETE",
                        body: JSON.stringify({ id: contact._id }),
                      });

                      const data = await res.json();
                      if (!res.ok) {
                        toast.error(data.error || "Failed to delete contact");
                        return;
                      }
                      toast.success("Contact deleted successfully");
                      refetch();
                    }}
                    className="bg-red-500 cursor-pointer text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </TableCell>
              </TableRow>
            ))}
          {!isLoading && filteredContacts.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-4">
                No contacts found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </section>
  );
};

export default Contacts;
