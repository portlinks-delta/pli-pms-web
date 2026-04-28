"use client";

import { useState, useEffect } from "react";
import { Building2, Plus } from "lucide-react";
import { ClientsTable } from "@/components/client-table-view";
import { ClientDetailView } from "@/components/client-detail-view";
import AddClientModal from "@/components/AddClientModal"; // Assume this is converted to Shadcn too
import { toast } from "sonner";
import { useClients } from '@/hooks/useClients';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function ClientsMaster() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { fetchClients, deleteClient } = useClients();
  const loadData = async (search = "") => {
    setLoading(true);
    try {
      const response = await fetchClients({ page: 1, limit: 100, search });
      setClients(response.clients);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Building2 className="h-8 w-8 text-blue-600" />
            Clients Master
          </h1>
          <p className="text-muted-foreground text-sm">
            Manage your business partners and contact directory.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingClient(null);
            setIsAddModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Client
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, mobile, or location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 h-11 bg-white border-slate-200 focus-visible:ring-blue-600 shadow-sm"
        />
      </div>

      <ClientsTable
        data={clients}
        loading={loading}
        onAdd={() => {
          setEditingClient(null);
          setIsAddModalOpen(true);
        }}
        onEdit={(c: any) => {
          setEditingClient(c);
          setIsAddModalOpen(true);
        }}
        onView={(c: any) => {
          setSelectedClient(c);
          setIsDetailOpen(true);
        }}
        onDelete={async (c: any) => {
          try {
            await deleteClient(c._id);
            toast.success("Client deleted successfully");
            loadData();
          } catch (err: any) {
            toast.error(err.message || "Failed to delete client");
          }
        }}
      />

      <ClientDetailView
        client={selectedClient}
        isOpen={isDetailOpen}
        onOpenChange={setIsDetailOpen}
      />


      <AddClientModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={loadData}
        editData={editingClient}
      />
    </div>
  );
}
