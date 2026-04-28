export const dynamic = "force-dynamic";
export const revalidate = 0;

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getLoginLogs } from "@/service/activity";
import { redirect } from "next/navigation";

const Monitor = async () => {
  const apiData = await getLoginLogs();
  const data = apiData.activity || [];

  return (
    <section className="w-full overflow-hidden container py-10 px-5">
      <h1 className="text-lg font-bold mt-5 mb-4">
        Recent Authentication Logs
      </h1>
      <Table className=" border rounded-md border-collapse border-border">
        <TableHeader className="bg-muted">
          <TableRow>
            <TableHead>Sr. No.</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>IP Address</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="">
          {data.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center">
                No recent activity
              </TableCell>
            </TableRow>
          )}

          {data?.map((log: any, idx: number) => (
            <TableRow key={log._id} className={`${log.success ? "" : ""}`}>
              <TableCell>{idx + 1}</TableCell>
              <TableCell>{log.email}</TableCell>
              <TableCell>{log.ip}</TableCell>
              <TableCell
                className={`
                ${log.success ? "text-green-600" : ""}
                ${log.reason === "IP_BLOCKED" ? "text-yellow-600" : ""}
                ${log.reason === "ACCOUNT_BLOCKED" ? "text-red-600" : ""}
                ${log.reason === "WRONG_PASSWORD" ? "text-red-600" : ""}
                `}
              >
                {log.reason}
              </TableCell>
              <TableCell>{formatDate(log.date)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
};

export default Monitor;

function formatDate(date: Date | string) {
  return new Date(date).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    weekday: "short",
  });
}
