import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import SeoHead from "@/components/SeoHead";
import SignatureCanvas from "@/components/paperwork/SignatureCanvas";
import {
  FileText, ClipboardList, Package, Wrench, Shield, DollarSign, Truck,
  Send, ArrowLeft, CheckCircle
} from "lucide-react";

const FORMS = [
  {
    id: "bill_of_lading",
    title: "Bill of Lading",
    description: "Primary contract document for all moves. Includes terms, payment schedule, and delivery acknowledgment.",
    icon: FileText,
    color: "bg-blue-50 text-blue-700",
    sections: [
      { name: "payment", label: "Payment & Terms", fields: [
        { name: "deposit_amount", label: "Deposit Amount", type: "number" },
        { name: "balance_due", label: "Balance Due", type: "number" },
        { name: "payment_method", label: "Payment Method", type: "text" },
        { name: "form_of_payment", label: "Form of Payment Notes", type: "textarea" },
      ]},
      { name: "services", label: "Special Services", fields: [
        { name: "storage", label: "Storage", type: "checkbox" },
        { name: "shuttle", label: "Shuttle", type: "checkbox" },
        { name: "stairs", label: "Stairs", type: "checkbox" },
        { name: "motorcycle", label: "Motorcycle", type: "checkbox" },
        { name: "long_carry", label: "Long Carry", type: "checkbox" },
        { name: "piano", label: "Piano", type: "checkbox" },
        { name: "safe", label: "Safe", type: "checkbox" },
        { name: "other_bulky", label: "Other / Bulky Items", type: "text" },
      ]},
      { name: "charges", label: "Charges", fields: [
        { name: "weight_charges_base", label: "Weight Charges (Base)", type: "number" },
        { name: "weight_charges_additional", label: "Weight Charges (Additional)", type: "number" },
        { name: "cubic_feet_charges", label: "Cubic Feet Charges", type: "number" },
        { name: "hourly_charges", label: "Hourly Charges", type: "number" },
        { name: "packing_labor", label: "Packing Materials & Labor", type: "number" },
        { name: "fuel_surcharge", label: "Fuel Surcharge", type: "number" },
        { name: "stairs_charges", label: "Stairs Charges", type: "number" },
        { name: "long_carry_charges", label: "Long Carry Charges", type: "number" },
        { name: "shuttle_charges", label: "Shuttle Charges", type: "number" },
        { name: "misc_charges", label: "Misc. Charges", type: "number" },
        { name: "grand_total", label: "Grand Total", type: "number" },
        { name: "partial_payment", label: "Partial Payment", type: "number" },
        { name: "balance_due_final", label: "Balance Due", type: "number" },
      ]},
      { name: "delivery", label: "Delivery Acknowledgment", fields: [
        { name: "delivery_condition", label: "Delivery Condition", type: "textarea" },
        { name: "delivery_notes", label: "Delivery Notes", type: "textarea" },
      ]},
    ]
  },
  {
    id: "inventory_list",
    title: "Inventory List",
    description: "Detailed itemized list of all goods being shipped with condition codes.",
    icon: ClipboardList,
    color: "bg-green-50 text-green-700",
    sections: [
      { name: "items", label: "Inventory Items", fields: [
        { name: "inventory_items", label: "Items (one per line: item | condition | notes)", type: "textarea" },
      ]},
      { name: "condition", label: "Condition Codes", fields: [
        { name: "condition_notes", label: "Condition Notes", type: "textarea" },
      ]},
      { name: "verification", label: "Verification", fields: [
        { name: "items_checked", label: "Items Checked Count", type: "number" },
        { name: "tape_lot_number", label: "Tape Lot Number", type: "text" },
        { name: "tape_color", label: "Tape Color", type: "text" },
        { name: "start_number", label: "Start Number", type: "text" },
        { name: "end_number", label: "End Number", type: "text" },
      ]},
    ]
  },
  {
    id: "packing_materials",
    title: "Packing Materials",
    description: "List of packing materials used with quantities and pricing.",
    icon: Package,
    color: "bg-amber-50 text-amber-700",
    sections: [
      { name: "materials", label: "Packing Materials", fields: [
        { name: "book_cartons", label: "Book Cartons", type: "number" },
        { name: "small_boxes", label: "Small Boxes", type: "number" },
        { name: "medium_boxes", label: "Medium Boxes", type: "number" },
        { name: "large_boxes", label: "Large Boxes", type: "number" },
        { name: "wardrobe_boxes", label: "Wardrobe Boxes", type: "number" },
        { name: "dish_boxes", label: "Dish Boxes", type: "number" },
        { name: "picture_box_small", label: "Picture Box (Small)", type: "number" },
        { name: "picture_box_large", label: "Picture Box (Large)", type: "number" },
        { name: "mattress_covers", label: "Mattress Covers", type: "number" },
        { name: "paper_pads", label: "Paper Pads", type: "number" },
        { name: "shrink_wrap", label: "Shrink Wrap (per item)", type: "number" },
        { name: "bubble_wrap", label: "Bubble Wrap (per ft)", type: "number" },
        { name: "tv_box_large", label: "TV Box 40in+", type: "number" },
        { name: "tv_box_small", label: "TV Box Under 39in", type: "number" },
        { name: "tape_rolls", label: "Tape Rolls", type: "number" },
        { name: "crating_small", label: "Crating (Small)", type: "number" },
        { name: "crating_medium", label: "Crating (Medium)", type: "number" },
        { name: "crating_large", label: "Crating (Large)", type: "number" },
        { name: "other_materials", label: "Other Materials", type: "textarea" },
      ]},
      { name: "pricing", label: "Pricing", fields: [
        { name: "sub_total", label: "Sub Total", type: "number" },
        { name: "discount", label: "Discount", type: "number" },
        { name: "tax", label: "Tax", type: "number" },
        { name: "grand_total_materials", label: "Grand Total", type: "number" },
      ]},
    ]
  },
  {
    id: "post_contract_services",
    title: "Post Contract Services",
    description: "Optional additional services that may be needed during delivery.",
    icon: Wrench,
    color: "bg-purple-50 text-purple-700",
    sections: [
      { name: "services", label: "Optional Services", fields: [
        { name: "flights_stairs", label: "Flights & Stairs Carry", type: "number" },
        { name: "long_carry", label: "Long Carry (per 70ft)", type: "number" },
        { name: "extra_stop", label: "Extra Stop (per 20 miles)", type: "number" },
        { name: "shuttle_service", label: "Shuttle Service", type: "number" },
        { name: "re_delivery", label: "Re-Delivery", type: "number" },
        { name: "elevator", label: "Elevator", type: "number" },
        { name: "waiting_service", label: "Waiting Service (per hr)", type: "number" },
        { name: "storage_service", label: "Storage Service (per 100 cu.ft/month)", type: "number" },
        { name: "other_services", label: "Other Services", type: "number" },
      ]},
      { name: "totals", label: "Totals", fields: [
        { name: "total_charges", label: "Total Charges", type: "number" },
      ]},
    ]
  },
  {
    id: "valuation_addendum",
    title: "Valuation Addendum",
    description: "Choose your level of liability protection for your shipment.",
    icon: Shield,
    color: "bg-red-50 text-red-700",
    sections: [
      { name: "coverage", label: "Coverage Selection", fields: [
        { name: "valuation_option", label: "Valuation Option", type: "select", options: ["full_replacement", "sixty_cents"] },
        { name: "declared_value", label: "Declared Total Value ($)", type: "number" },
        { name: "deductible", label: "Deductible ($)", type: "number" },
      ]},
      { name: "costs", label: "Cost Estimate", fields: [
        { name: "valuation_cost", label: "Valuation Cost", type: "number" },
      ]},
    ]
  },
  {
    id: "revised_estimate",
    title: "Revised Written Estimate",
    description: "Updated estimate if additional items or services are added at pickup.",
    icon: DollarSign,
    color: "bg-teal-50 text-teal-700",
    sections: [
      { name: "estimate", label: "Estimate Details", fields: [
        { name: "original_estimate", label: "Original Estimate", type: "number" },
        { name: "revised_estimate_amount", label: "Revised Estimate", type: "number" },
        { name: "price_adjustment", label: "Price Adjustment", type: "number" },
        { name: "new_balance_due", label: "New Balance Due", type: "number" },
        { name: "reason_for_revision", label: "Reason for Revision", type: "textarea" },
      ]},
    ]
  },
  {
    id: "carrier_agreement",
    title: "Carrier Agreement",
    description: "Broker-carrier agreement for interstate moves (49 CFR 375.409).",
    icon: Truck,
    color: "bg-slate-50 text-slate-700",
    sections: [
      { name: "carrier", label: "Carrier Information", fields: [
        { name: "carrier_name_agreement", label: "Carrier Name", type: "text" },
        { name: "carrier_address", label: "Carrier Address", type: "textarea" },
        { name: "carrier_city", label: "City", type: "text" },
        { name: "carrier_state", label: "State", type: "text" },
        { name: "carrier_zip", label: "Zip", type: "text" },
        { name: "carrier_dot", label: "US DOT Number", type: "text" },
        { name: "carrier_mc", label: "ICC/MC Number", type: "text" },
      ]},
      { name: "terms", label: "Agreement Terms", fields: [
        { name: "broker_compensation", label: "Broker Compensation (%)", type: "number" },
        { name: "agreement_date", label: "Agreement Date", type: "date" },
        { name: "agreement_notes", label: "Additional Notes", type: "textarea" },
      ]},
    ]
  },
];

export default function Paperwork() {
  const [selectedForm, setSelectedForm] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, Record<string, unknown>>>({});
  const [commonFields, setCommonFields] = useState({
    moveOrderNumber: "",
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    customerAddress: "",
    customerCity: "",
    customerState: "TX",
    customerZip: "",
    destinationAddress: "",
    destinationCity: "",
    destinationState: "",
    destinationZip: "",
    pickUpDate: "",
    firstDeliveryDate: "",
  });
  const [shipperSignature, setShipperSignature] = useState("");
  const [shipperSignatureType, setShipperSignatureType] = useState<"drawn" | "typed">("drawn");
  const [carrierSignature, setCarrierSignature] = useState("");
  const [carrierSignatureType, setCarrierSignatureType] = useState<"drawn" | "typed">("drawn");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { toast } = useToast();

  const selectedFormData = FORMS.find((f) => f.id === selectedForm);

  const updateFormValue = (formId: string, field: string, value: unknown) => {
    setFormValues((prev) => ({
      ...prev,
      [formId]: { ...prev[formId], [field]: value },
    }));
  };

  const handleSubmit = async () => {
    if (!selectedFormData) return;
    if (!commonFields.customerName || !commonFields.customerEmail || !commonFields.customerPhone) {
      toast({ title: "Required fields missing", description: "Please fill in customer name, email, and phone.", variant: "destructive" });
      return;
    }
    if (!shipperSignature) {
      toast({ title: "Signature required", description: "Please provide the shipper's signature.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        formType: selectedFormData.id,
        ...commonFields,
        formData: formValues[selectedFormData.id] || {},
        shipperSignature,
        shipperSignatureType,
        shipperSignedAt: new Date().toISOString(),
        carrierSignature,
        carrierSignatureType,
        carrierSignedAt: carrierSignature ? new Date().toISOString() : null,
      };

      const response = await fetch("/api/paperwork", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Failed to submit");

      setShowSuccess(true);
      toast({ title: "Paperwork submitted!", description: "A copy has been emailed to you and our sales team." });
    } catch (err) {
      toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedForm(null);
    setFormValues({});
    setCommonFields({
      moveOrderNumber: "",
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      customerAddress: "",
      customerCity: "",
      customerState: "TX",
      customerZip: "",
      destinationAddress: "",
      destinationCity: "",
      destinationState: "",
      destinationZip: "",
      pickUpDate: "",
      firstDeliveryDate: "",
    });
    setShipperSignature("");
    setCarrierSignature("");
    setShowSuccess(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <SeoHead
        title="Moving Paperwork | OneWorld Van Lines"
        description="Complete and submit your moving paperwork online: Bill of Lading, Inventory List, Packing Materials, Post Contract Services, Valuation Addendum, Revised Estimate, and Carrier Agreement."
        canonical="https://oneworldvanlines.net/paperwork"
      />

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <h1 className="font-serif text-4xl font-bold text-primary mb-3">Moving Paperwork</h1>
          <p className="text-muted-foreground max-w-2xl">
            Complete and submit your moving documentation electronically. Select a form below, fill in the details,
            and both you and our team will receive a signed copy via email.
          </p>
        </div>

        {showSuccess ? (
          <Card className="max-w-lg mx-auto text-center py-12">
            <CardContent className="space-y-4">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <h2 className="font-serif text-2xl font-bold">Paperwork Submitted!</h2>
              <p className="text-muted-foreground">
                A copy has been emailed to you at {commonFields.customerEmail} and our sales team.
              </p>
              <div className="flex gap-3 justify-center pt-4">
                <Button onClick={resetForm}>Submit Another Form</Button>
                <Button variant="outline" asChild>
                  <Link href="/">Return Home</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FORMS.map((form) => {
              const Icon = form.icon;
              return (
                <Card
                  key={form.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow group"
                  onClick={() => setSelectedForm(form.id)}
                >
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-lg ${form.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <CardTitle className="font-serif text-xl">{form.title}</CardTitle>
                    <CardDescription className="text-sm">{form.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full">Open Form</Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <Dialog open={!!selectedForm && !showSuccess} onOpenChange={() => setSelectedForm(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              {selectedFormData?.title}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Common Fields */}
            <div className="bg-muted/30 rounded-lg p-4 space-y-4">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Move Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Move Order #</Label>
                  <Input value={commonFields.moveOrderNumber} onChange={(e) => setCommonFields({ ...commonFields, moveOrderNumber: e.target.value })} placeholder="e.g., 12345" />
                </div>
                <div className="space-y-2">
                  <Label>Customer Name *</Label>
                  <Input value={commonFields.customerName} onChange={(e) => setCommonFields({ ...commonFields, customerName: e.target.value })} placeholder="Full name" required />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input type="email" value={commonFields.customerEmail} onChange={(e) => setCommonFields({ ...commonFields, customerEmail: e.target.value })} placeholder="email@example.com" required />
                </div>
                <div className="space-y-2">
                  <Label>Phone *</Label>
                  <Input value={commonFields.customerPhone} onChange={(e) => setCommonFields({ ...commonFields, customerPhone: e.target.value })} placeholder="(000) 000-0000" required />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Origin Address</Label>
                  <Input value={commonFields.customerAddress} onChange={(e) => setCommonFields({ ...commonFields, customerAddress: e.target.value })} placeholder="Street address" />
                </div>
                <div className="space-y-2">
                  <Label>Origin City</Label>
                  <Input value={commonFields.customerCity} onChange={(e) => setCommonFields({ ...commonFields, customerCity: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>State</Label>
                    <Input value={commonFields.customerState} onChange={(e) => setCommonFields({ ...commonFields, customerState: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Zip</Label>
                    <Input value={commonFields.customerZip} onChange={(e) => setCommonFields({ ...commonFields, customerZip: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Destination Address</Label>
                  <Input value={commonFields.destinationAddress} onChange={(e) => setCommonFields({ ...commonFields, destinationAddress: e.target.value })} placeholder="Street address" />
                </div>
                <div className="space-y-2">
                  <Label>Destination City</Label>
                  <Input value={commonFields.destinationCity} onChange={(e) => setCommonFields({ ...commonFields, destinationCity: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>State</Label>
                    <Input value={commonFields.destinationState} onChange={(e) => setCommonFields({ ...commonFields, destinationState: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Zip</Label>
                    <Input value={commonFields.destinationZip} onChange={(e) => setCommonFields({ ...commonFields, destinationZip: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Pick-up Date</Label>
                  <Input type="date" value={commonFields.pickUpDate} onChange={(e) => setCommonFields({ ...commonFields, pickUpDate: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>1st Available Delivery Date</Label>
                  <Input type="date" value={commonFields.firstDeliveryDate} onChange={(e) => setCommonFields({ ...commonFields, firstDeliveryDate: e.target.value })} />
                </div>
              </div>
            </div>

            {/* Form-specific sections */}
            {selectedFormData?.sections.map((section) => (
              <div key={section.name} className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider border-b pb-2">
                  {section.label}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {section.fields.map((field) => {
                    const value = formValues[selectedFormData.id]?.[field.name] ?? "";
                    if (field.type === "textarea") {
                      return (
                        <div key={field.name} className="space-y-2 md:col-span-2">
                          <Label className="text-sm">{field.label}</Label>
                          <Textarea
                            value={String(value)}
                            onChange={(e) => updateFormValue(selectedFormData.id, field.name, e.target.value)}
                            rows={3}
                            className="text-sm"
                          />
                        </div>
                      );
                    }
                    if (field.type === "checkbox") {
                      return (
                        <div key={field.name} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={field.name}
                            checked={!!value}
                            onChange={(e) => updateFormValue(selectedFormData.id, field.name, e.target.checked)}
                            className="w-4 h-4 rounded border-gray-300"
                          />
                          <Label htmlFor={field.name} className="text-sm font-normal">{field.label}</Label>
                        </div>
                      );
                    }
                    if (field.type === "select") {
                      return (
                        <div key={field.name} className="space-y-2">
                          <Label className="text-sm">{field.label}</Label>
                          <select
                            value={String(value)}
                            onChange={(e) => updateFormValue(selectedFormData.id, field.name, e.target.value)}
                            className="w-full px-3 py-2 border rounded-md text-sm bg-white"
                          >
                            <option value="">Select...</option>
                            {field.options?.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt === "full_replacement" ? "Full Replacement Value" : opt === "sixty_cents" ? "60¢ per lb per article" : opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    }
                    return (
                      <div key={field.name} className="space-y-2">
                        <Label className="text-sm">{field.label}</Label>
                        <Input
                          type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
                          value={String(value)}
                          onChange={(e) => updateFormValue(selectedFormData.id, field.name, field.type === "number" ? parseFloat(e.target.value) || 0 : e.target.value)}
                          className="text-sm"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Carrier Info (pre-filled) */}
            <div className="bg-muted/30 rounded-lg p-4 space-y-4">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Carrier Information (One World Van Lines)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Name:</span> One World Van Lines</div>
                <div><span className="text-muted-foreground">Phone:</span> (660) 667-7770</div>
                <div><span className="text-muted-foreground">Address:</span> 2305 Belt Line Rd #120B, Carrollton, TX 75006</div>
                <div><span className="text-muted-foreground">DOT #:</span> 3980000</div>
                <div><span className="text-muted-foreground">MC #:</span> 1500000</div>
              </div>
            </div>

            {/* Signatures */}
            <div className="space-y-6">
              <SignatureCanvas
                label="Shipper (Customer) Signature *"
                onChange={(sig, type) => { setShipperSignature(sig); setShipperSignatureType(type); }}
                value={shipperSignature}
                signatureType={shipperSignatureType}
              />
              <SignatureCanvas
                label="Carrier (Driver) Signature"
                onChange={(sig, type) => { setCarrierSignature(sig); setCarrierSignatureType(type); }}
                value={carrierSignature}
                signatureType={carrierSignatureType}
              />
            </div>
          </div>

          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setSelectedForm(null)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
              <Send className="w-4 h-4" />
              {isSubmitting ? "Submitting..." : "Submit Paperwork"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
