import { useState } from "react";
import { Link } from "wouter";
import AdminLayout from "@/components/layout/AdminLayout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Eye, ClipboardList, FileText } from "lucide-react";
import { format } from "date-fns";

interface PaperworkSubmission {
  id: number;
  formType: string;
  moveOrderNumber: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string | null;
  customerCity: string | null;
  customerState: string | null;
  customerZip: string | null;
  destinationAddress: string | null;
  destinationCity: string | null;
  destinationState: string | null;
  destinationZip: string | null;
  pickUpDate: string | null;
  firstDeliveryDate: string | null;
  formData: Record<string, unknown> | null;
  shipperSignature: string | null;
  shipperSignatureType: string | null;
  shipperSignedAt: string | null;
  carrierSignature: string | null;
  carrierSignatureType: string | null;
  carrierSignedAt: string | null;
  carrierName: string | null;
  carrierDotNumber: string | null;
  carrierMcNumber: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const formTypeLabels: Record<string, string> = {
  bill_of_lading: "Bill of Lading",
  inventory_list: "Inventory List",
  packing_materials: "Packing Materials",
  post_contract_services: "Post Contract Services",
  valuation_addendum: "Valuation Addendum",
  revised_estimate: "Revised Estimate",
  carrier_agreement: "Carrier Agreement",
};

const formTypeColors: Record<string, string> = {
  bill_of_lading: "bg-blue-100 text-blue-800",
  inventory_list: "bg-green-100 text-green-800",
  packing_materials: "bg-amber-100 text-amber-800",
  post_contract_services: "bg-purple-100 text-purple-800",
  valuation_addendum: "bg-red-100 text-red-800",
  revised_estimate: "bg-teal-100 text-teal-800",
  carrier_agreement: "bg-slate-100 text-slate-800",
};

function usePaperworkSubmissions() {
  const [data, setData] = useState<PaperworkSubmission[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/paperwork");
      if (!res.ok) throw new Error("Failed to fetch");
      const json = await res.json();
      setData(json.submissions || []);
    } catch (err) {
      setError("Failed to load paperwork submissions");
    } finally {
      setIsLoading(false);
    }
  };

  return { data, isLoading, error, refetch: fetchData };
}

export default function PaperworkList() {
  const [search, setSearch] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState<PaperworkSubmission | null>(null);
  const { data: submissions, isLoading, refetch } = usePaperworkSubmissions();

  // Filter submissions
  const filtered = submissions?.filter((sub) => {
    const query = search.toLowerCase();
    return (
      sub.customerName.toLowerCase().includes(query) ||
      sub.customerEmail.toLowerCase().includes(query) ||
      sub.customerPhone.includes(query) ||
      sub.moveOrderNumber?.toLowerCase().includes(query) ||
      formTypeLabels[sub.formType]?.toLowerCase().includes(query)
    );
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-serif font-bold text-foreground flex items-center gap-2">
              <ClipboardList className="w-6 h-6" />
              Paperwork Submissions
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              View and manage all submitted moving paperwork forms
            </p>
          </div>
          <Button variant="outline" onClick={() => refetch()}>
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{submissions?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {submissions?.filter((s) => s.status === "pending").length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {submissions?.filter((s) => s.status === "completed").length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {submissions?.filter((s) => {
                  const d = new Date(s.createdAt);
                  const today = new Date();
                  return d.toDateString() === today.toDateString();
                }).length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by customer name, email, phone, order number, or form type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Form Type</TableHead>
                    <TableHead>Order #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Pick-up Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="w-[80px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 9 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : filtered && filtered.length > 0 ? (
                    filtered.map((sub) => (
                      <TableRow key={sub.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedSubmission(sub)}>
                        <TableCell className="font-medium">#{sub.id}</TableCell>
                        <TableCell>
                          <Badge className={formTypeColors[sub.formType] || "bg-gray-100 text-gray-800"}>
                            {formTypeLabels[sub.formType] || sub.formType}
                          </Badge>
                        </TableCell>
                        <TableCell>{sub.moveOrderNumber || "—"}</TableCell>
                        <TableCell>
                          <div className="font-medium">{sub.customerName}</div>
                          <div className="text-xs text-muted-foreground">
                            {sub.customerCity}, {sub.customerState}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{sub.customerEmail}</div>
                          <div className="text-xs text-muted-foreground">{sub.customerPhone}</div>
                        </TableCell>
                        <TableCell>{sub.pickUpDate ? format(new Date(sub.pickUpDate), "MMM d, yyyy") : "—"}</TableCell>
                        <TableCell>
                          <Badge variant={sub.status === "completed" ? "default" : "secondary"}>
                            {sub.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(sub.createdAt), "MMM d, yyyy h:mm a")}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedSubmission(sub); }}>
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                        <FileText className="w-8 h-8 mx-auto mb-3 opacity-50" />
                        <p>No paperwork submissions found</p>
                        <p className="text-sm mt-1">Submissions will appear here once customers fill out forms on the paperwork page</p>
                        <Button variant="outline" className="mt-4" asChild>
                          <Link href="/paperwork">View Paperwork Page</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedSubmission} onOpenChange={() => setSelectedSubmission(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedSubmission && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl flex items-center gap-2">
                  <Badge className={formTypeColors[selectedSubmission.formType]}>
                    {formTypeLabels[selectedSubmission.formType]}
                  </Badge>
                  <span>Order #{selectedSubmission.moveOrderNumber || selectedSubmission.id}</span>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Customer Info */}
                <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Customer Information</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-muted-foreground">Name:</span> {selectedSubmission.customerName}</div>
                    <div><span className="text-muted-foreground">Phone:</span> {selectedSubmission.customerPhone}</div>
                    <div><span className="text-muted-foreground">Email:</span> {selectedSubmission.customerEmail}</div>
                    <div><span className="text-muted-foreground">Order #:</span> {selectedSubmission.moveOrderNumber || "—"}</div>
                  </div>
                </div>

                {/* Move Details */}
                <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Move Details</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Origin:</span><br />
                      {selectedSubmission.customerAddress || "—"}<br />
                      {selectedSubmission.customerCity}, {selectedSubmission.customerState} {selectedSubmission.customerZip}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Destination:</span><br />
                      {selectedSubmission.destinationAddress || "—"}<br />
                      {selectedSubmission.destinationCity}, {selectedSubmission.destinationState} {selectedSubmission.destinationZip}
                    </div>
                    <div><span className="text-muted-foreground">Pick-up:</span> {selectedSubmission.pickUpDate || "—"}</div>
                    <div><span className="text-muted-foreground">Delivery:</span> {selectedSubmission.firstDeliveryDate || "—"}</div>
                  </div>
                </div>

                {/* Carrier Info */}
                <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Carrier Information</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-muted-foreground">Name:</span> {selectedSubmission.carrierName || "One World Van Lines"}</div>
                    <div><span className="text-muted-foreground">DOT #:</span> {selectedSubmission.carrierDotNumber || "—"}</div>
                    <div><span className="text-muted-foreground">MC #:</span> {selectedSubmission.carrierMcNumber || "—"}</div>
                  </div>
                </div>

                {/* Form Data */}
                {selectedSubmission.formData && Object.keys(selectedSubmission.formData).length > 0 && (
                  <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                    <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Form Details</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {Object.entries(selectedSubmission.formData).map(([key, value]) => (
                        <div key={key}>
                          <span className="text-muted-foreground">{key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}:</span>{" "}
                          {typeof value === "object" ? JSON.stringify(value) : String(value)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Signatures */}
                <div className="grid grid-cols-2 gap-4">
                  {selectedSubmission.shipperSignature && (
                    <div className="bg-muted/30 rounded-lg p-4 space-y-2">
                      <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Shipper Signature</h3>
                      <div className="text-xs text-muted-foreground">
                        {selectedSubmission.shipperSignatureType === "typed" ? "Typed" : "Drawn"} · {selectedSubmission.shipperSignedAt ? format(new Date(selectedSubmission.shipperSignedAt), "MMM d, h:mm a") : "—"}
                      </div>
                      {selectedSubmission.shipperSignatureType === "drawn" ? (
                        <img src={selectedSubmission.shipperSignature} alt="Shipper signature" className="max-w-full h-auto border rounded bg-white" />
                      ) : (
                        <p className="font-serif text-lg italic text-primary">{selectedSubmission.shipperSignature}</p>
                      )}
                    </div>
                  )}
                  {selectedSubmission.carrierSignature && (
                    <div className="bg-muted/30 rounded-lg p-4 space-y-2">
                      <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Carrier Signature</h3>
                      <div className="text-xs text-muted-foreground">
                        {selectedSubmission.carrierSignatureType === "typed" ? "Typed" : "Drawn"} · {selectedSubmission.carrierSignedAt ? format(new Date(selectedSubmission.carrierSignedAt), "MMM d, h:mm a") : "—"}
                      </div>
                      {selectedSubmission.carrierSignatureType === "drawn" ? (
                        <img src={selectedSubmission.carrierSignature} alt="Carrier signature" className="max-w-full h-auto border rounded bg-white" />
                      ) : (
                        <p className="font-serif text-lg italic text-primary">{selectedSubmission.carrierSignature}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Metadata */}
                <div className="text-xs text-muted-foreground border-t pt-4">
                  <div className="flex justify-between">
                    <span>Submitted: {format(new Date(selectedSubmission.createdAt), "MMM d, yyyy h:mm a")}</span>
                    <span>Status: <Badge variant={selectedSubmission.status === "completed" ? "default" : "secondary"}>{selectedSubmission.status}</Badge></span>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
