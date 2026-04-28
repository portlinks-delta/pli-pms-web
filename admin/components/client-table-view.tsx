"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ClientsTableProps {
  data: any[];
  loading: boolean;
  onAdd: () => void;
  onEdit: (client: any) => void;
  onView: (client: any) => void;
  onDelete: (client: any) => void;
}

export function ClientsTable({ data, loading, onAdd, onEdit, onView, onDelete }: ClientsTableProps) {
  const [selectedClient, setSelectedClient] = useState<any | null>(null);
  const [clientToDelete, setClientToDelete] = useState<any | null>(null);

  if (loading) {
    return (
      <div className="h-40 flex items-center justify-center text-muted-foreground italic bg-white border rounded-xl animate-pulse">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 bg-blue-600 rounded-full animate-bounce" />
          Loading clients database...
        </div>
      </div>
    );
  }

  console.log("ClientsTable received data:", data);

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 bg-white border rounded-xl border-dashed">
        <div className="p-3 bg-slate-50 rounded-full mb-3">
          <Search className="h-8 w-8 text-slate-200" />
        </div>
        <h3 className="text-base font-bold text-slate-900">No Clients Found</h3>
        <p className="text-slate-500 text-xs mb-4 text-center max-w-[220px]">
          Start by adding a new business partner.
        </p>
        <Button onClick={onAdd} variant="outline" size="sm" className="shadow-sm">
          Add Your First Client
        </Button>
      </div>
    );
  }

  const handleView = (client: any) => {
    setSelectedClient(client);
    onView(client);
  };

  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead className="font-bold text-xs py-3">Company Name</TableHead>
            <TableHead className="font-bold text-xs py-3">Contact Info</TableHead>
            <TableHead className="font-bold text-xs py-3">Description</TableHead>
            <TableHead className="font-bold text-xs py-3">Status</TableHead>
            <TableHead className="font-bold text-xs py-3 text-right pr-6">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.map((client) => (
            <TableRow
              key={client._id}
              className="hover:bg-muted/30 transition-colors group"
            >
              <TableCell className="py-2">
                <div className="flex flex-col gap-0.5">
                  <div className="font-semibold text-sm">
                    {client.companyName || client.Company_Name || "Unnamed Company"}
                  </div>
                  <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                    {client.location || client.Location || "No location"}
                  </div>
                </div>
              </TableCell>

              <TableCell className="py-2">
                <div className="flex flex-col gap-0.5">
                  <div className="font-medium text-sm">
                    {client.clientName || "No Name"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {client.contactNumber || "N/A"} - {client.email || "N/A"}
                  </div>
                </div>
              </TableCell>

              <TableCell className="py-2 max-w-[200px]">
                <p className="text-xs text-muted-foreground truncate" title={client.clientNotes}>
                  {client.clientNotes || "-"}
                </p>
              </TableCell>

              <TableCell className="py-2">
                <Badge variant={client.isActive ? "default" : "secondary"}>
                  {client.isActive ? "Active" : "Inactive"}
                </Badge>
              </TableCell>

              <TableCell className="text-right pr-6 py-2">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleView(client)}
                  >
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(client)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setClientToDelete(client)}
                  >
                    Delete
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AlertDialog open={!!clientToDelete} onOpenChange={(open) => !open && setClientToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the client
              and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 focus:ring-red-600 hover:bg-red-700"
              onClick={() => {
                if (clientToDelete) {
                  onDelete(clientToDelete);
                  setClientToDelete(null);
                }
              }}
            >
              Confirm Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}