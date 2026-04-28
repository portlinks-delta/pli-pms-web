import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import {
  Building2, MapPin, Mail, Phone, Calendar, Clock, FileText
} from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function ClientDetailView({ client, isOpen, onOpenChange }: any) {
  if (!client) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-3xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Building2 className="text-blue-600 h-6 w-6" />
            </div>
            <div>
              <DialogTitle className="text-xl">{client.companyName}</DialogTitle>
              <p className="text-sm text-muted-foreground font-mono">ID: {client._id}</p>
            </div>
          </div>
        </DialogHeader>
        <Separator />

        <div className="grid grid-cols-2 gap-6 py-4">
          <div className="space-y-4">
            <h4 className="font-bold text-sm uppercase text-slate-500">Business Info</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-slate-400" /> <strong>GST/PAN:</strong> {client.gstNo}</div>
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" /> <strong>Location:</strong> {client.location}</div>
              <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-slate-400" /> <strong>Joined:</strong> {new Date(client.createdAt).toLocaleDateString()}</div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-sm uppercase text-slate-500">Contact Details</h4>
            <div className="space-y-2 text-sm">
              <div className="font-medium text-blue-600">{client.clientName}</div>
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" /> {client.email}</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" /> {client.contactNumber}</div>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-lg border">
          <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">Description / Internal Notes</h4>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
            {client.clientNotes || "No additional notes provided for this client."}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}