"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { formatDate } from "date-fns";
import SubscriberRow from "@/components/SubscriberRow";

import DeleteNewsLetterUser from "@/components/DeleteNewsLetterUser";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RiFileExcel2Fill } from "react-icons/ri";
import { Input } from "@/components/ui/input";
import { useQueryState } from "nuqs";
import { useDebouncedCallback } from "use-debounce";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type subscriber = {
  _id: string;
  email: string;
  name: string;
  phone: string;
  status: "subscribed" | "unsubscribed";
  createdAt: string;
  authorInterst: {
    _id: string;
    name: string;
  };
  interests: string[];
};
const NewsLetterSubscribers = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useQueryState("search", {
    defaultValue: "",
  });
  const [perPage, setPerPage] = useQueryState("perPage", {
    defaultValue: "10",
  });

  const {
    data: cleanedData = [],
    isLoading,
    isFetching,
    error,
  } = useQuery({
    queryKey: ["subscribers", currentPage, search, perPage],
    queryFn: async () => {
      const res = await fetch(
        `/api/subscribe?page=${currentPage}&search=${encodeURIComponent(
          search,
        )}&limit=${perPage}`,
      );
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const onSearch = useDebouncedCallback((value: string) => {
    setCurrentPage(1);
    setSearch(value);
  }, 500);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <p className="text-red-500">{error.message}</p>
      </div>
    );
  }
  const pagination = cleanedData?.pagination;
  const formattedPages = (number: string) => {
    const formatter = new Intl.NumberFormat("en-US");
    return formatter.format(Number(number));
  };
  return (
    <section className="py-5 px-5 md:px-10">
      <h1 className="text-xl md:text-2xl text-center mt-5 mb-10 font-medium">
        NewsLetter Subscribers
      </h1>
      <div className="flex items-center gap-2">
        <Input
          type="search"
          autoFocus
          placeholder="Search by email"
          aria-label="Search subscribers by email"
          defaultValue={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      <div className="flex pb-10 items-center">
        <Button
          size="sm"
          className="bg-green-800 text-xs my-4 hover:bg-green-900 duration-300 transition-all ease-in-out"
          onClick={async () => {
            const res = await fetch("/api/subscribe/export");
            const blob = await res.blob();

            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "newsletter-subscribers.xlsx";
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          <RiFileExcel2Fill />
          Export to Excel
        </Button>
      </div>

      {cleanedData.pagination && (
        <p className="text-base mb-10 font-medium text-muted-foreground">
          Total: {formattedPages(`${cleanedData.pagination.total}`)} subscribers
        </p>
      )}
      <div>
        <Table className="min-w-full">
          <TableHeader className="bg-muted border">
            <TableRow>
              <TableHead>Sr.No</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone Number</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-50">Interests</TableHead>
              <TableHead>Author Interest</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody className="border p- w-full">
            {cleanedData?.subscribers?.map(
              (subscriber: subscriber, index: number) => (
                <TableRow className="px-3" key={subscriber._id}>
                  <TableCell>{`${index + 1}`}</TableCell>
                  <TableCell>{subscriber.name}</TableCell>
                  <TableCell>{subscriber.email}</TableCell>
                  <TableCell>{subscriber.phone}</TableCell>
                  <TableCell>
                    <SubscriberRow subscriber={subscriber} />
                  </TableCell>
                  <TableCell className="flex items-center flex-wrap w-full gap-1">
                    {subscriber.interests &&
                      subscriber.interests.map((item, idx) => (
                        <Badge key={idx} variant={"secondary"}>
                          {item}
                        </Badge>
                      ))}
                  </TableCell>
                  <TableCell>
                    {subscriber.authorInterst
                      ? subscriber.authorInterst.name
                      : "null"}
                  </TableCell>

                  <TableCell>
                    {formatDate(subscriber.createdAt, "dd MMM yyyy hh:mm aa")}
                  </TableCell>
                  <TableCell>
                    <DeleteNewsLetterUser subscriber={subscriber} />
                  </TableCell>
                </TableRow>
              ),
            )}
          </TableBody>
        </Table>
        {cleanedData?.subscribers?.length === 0 && (
          <div className="text-center text-muted-foreground py-10">
            No subscribers found
          </div>
        )}
        {isLoading && (
          <div className="grid place-items-center gap-3 mt-3">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-10 w-full rounded-none" />
            ))}
          </div>
        )}{" "}
        {isFetching && (
          <div className="grid place-items-center gap-3 mt-3">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-10 w-full rounded-none" />
            ))}
          </div>
        )}
      </div>
      {pagination && (
        <div className="flex flex-col md:flex-row mb-32 overflow-x-auto w-full justify-between items-center gap-5 mt-8">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              Prev
            </Button>

            <span>{`${pagination.page} of ${pagination.totalPages}`}</span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === pagination.totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Select onValueChange={(value) => setPerPage(value)}>
              <SelectTrigger className="w-full w-fit">
                <SelectValue placeholder="Rows per page" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-base font-medium text-muted-foreground">
              {`1 - ${perPage} of ${pagination.total.toLocaleString()}`}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

export default NewsLetterSubscribers;
