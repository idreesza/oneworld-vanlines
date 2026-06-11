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

  // Bill of Lading charge type state
  const [bolChargeType, setBolChargeType] = useState<"weight" | "cubic_feet" | "hourly" | "">("");
  const [bolWeightBase, setBolWeightBase] = useState({ lbs: "", rate: "", total: 0 });
  const [bolWeightAdd, setBolWeightAdd] = useState({ lbs: "", rate: "", total: 0 });
  const [bolCubicBase, setBolCubicBase] = useState({ cuft: "", rate: "", total: 0 });
  const [bolCubicAdd, setBolCubicAdd] = useState({ cuft: "", rate: "", total: 0 });
  const [bolHourlyBase, setBolHourlyBase] = useState({ hours: "", rate: "", total: 0 });
  const [bolHourlyAdd, setBolHourlyAdd] = useState({ hours: "", rate: "", total: 0 });
  const [bolExtras, setBolExtras] = useState<Array<{ name: string; amount: number }>>([]);
  const [bolExtraName, setBolExtraName] = useState("");
  const [bolExtraAmount, setBolExtraAmount] = useState("");
  const [bolPartialPayments, setBolPartialPayments] = useState<number[]>([]);
  const [bolPartialInput, setBolPartialInput] = useState("");
  const [bolFinalPayment, setBolFinalPayment] = useState({ amount: "", method: "", paid: false });

  const selectedFormData = FORMS.find((f) => f.id === selectedForm);

  const updateFormValue = (formId: string, field: string, value: unknown) => {
    setFormValues((prev) => ({
      ...prev,
      [formId]: { ...prev[formId], [field]: value },
    }));
  };

  // Bill of Lading computed totals
  const bolMainTotal = bolChargeType === "weight"
    ? bolWeightBase.total + bolWeightAdd.total
    : bolChargeType === "cubic_feet"
    ? bolCubicBase.total + bolCubicAdd.total
    : bolChargeType === "hourly"
    ? bolHourlyBase.total + bolHourlyAdd.total
    : 0;
  const bolExtrasTotal = bolExtras.reduce((sum, e) => sum + e.amount, 0);
  const bolGrandTotal = bolMainTotal + bolExtrasTotal + (Number(formValues.bill_of_lading?.packing_labor ?? 0) || 0);
  const bolPartialTotal = bolPartialPayments.reduce((sum, p) => sum + p, 0);
  const bolBalanceDue = bolGrandTotal - bolPartialTotal;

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
      const baseFormData = formValues[selectedFormData.id] || {};
      const bolCharges = selectedFormData.id === "bill_of_lading" ? {
        charge_type: bolChargeType,
        ...(bolChargeType === "weight" ? {
          weight_base: bolWeightBase,
          weight_additional: bolWeightAdd,
        } : bolChargeType === "cubic_feet" ? {
          cubic_base: bolCubicBase,
          cubic_additional: bolCubicAdd,
        } : bolChargeType === "hourly" ? {
          hourly_base: bolHourlyBase,
          hourly_additional: bolHourlyAdd,
        } : {}),
        extras: bolExtras,
        extras_total: bolExtrasTotal,
        main_total: bolMainTotal,
        grand_total: bolGrandTotal,
        partial_payments: bolPartialPayments,
        partial_total: bolPartialTotal,
        balance_due: bolBalanceDue,
        final_payment: bolFinalPayment,
      } : {};

      const payload = {
        formType: selectedFormData.id,
        ...commonFields,
        formData: { ...baseFormData, ...bolCharges },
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
    setBolChargeType("");
    setBolWeightBase({ lbs: "", rate: "", total: 0 });
    setBolWeightAdd({ lbs: "", rate: "", total: 0 });
    setBolCubicBase({ cuft: "", rate: "", total: 0 });
    setBolCubicAdd({ cuft: "", rate: "", total: 0 });
    setBolHourlyBase({ hours: "", rate: "", total: 0 });
    setBolHourlyAdd({ hours: "", rate: "", total: 0 });
    setBolExtras([]);
    setBolExtraName("");
    setBolExtraAmount("");
    setBolPartialPayments([]);
    setBolPartialInput("");
    setBolFinalPayment({ amount: "", method: "", paid: false });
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

            {/* Bill of Lading Custom Charges UI */}
            {selectedFormData?.id === "bill_of_lading" && (
              <div className="bg-muted/30 rounded-lg p-4 space-y-5">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Charges</h3>

                {/* Charge Type Selector */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Select Charge Method</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {(["weight", "cubic_feet", "hourly"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setBolChargeType(type)}
                        className={`px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                          bolChargeType === type
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-white text-muted-foreground border-border hover:border-primary/50"
                        }`}
                      >
                        {type === "weight" ? "By Weight" : type === "cubic_feet" ? "By Cubic Feet" : "Hourly"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Weight Charges */}
                {bolChargeType === "weight" && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-lg border p-4 space-y-3">
                      <h4 className="font-semibold text-sm">Base Weight Charge</h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Weight (lbs)</Label>
                          <Input type="number" value={bolWeightBase.lbs} onChange={(e) => {
                            const lbs = e.target.value;
                            const rate = bolWeightBase.rate;
                            setBolWeightBase({ lbs, rate, total: Number(lbs) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Rate per lb ($)</Label>
                          <Input type="number" step="0.01" value={bolWeightBase.rate} onChange={(e) => {
                            const rate = e.target.value;
                            const lbs = bolWeightBase.lbs;
                            setBolWeightBase({ lbs, rate, total: Number(lbs) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Total ($)</Label>
                          <div className="h-9 flex items-center px-3 bg-muted rounded-md text-sm font-semibold">${bolWeightBase.total.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg border p-4 space-y-3">
                      <h4 className="font-semibold text-sm">Additional Weight Charge</h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Weight (lbs)</Label>
                          <Input type="number" value={bolWeightAdd.lbs} onChange={(e) => {
                            const lbs = e.target.value;
                            const rate = bolWeightAdd.rate;
                            setBolWeightAdd({ lbs, rate, total: Number(lbs) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Rate per lb ($)</Label>
                          <Input type="number" step="0.01" value={bolWeightAdd.rate} onChange={(e) => {
                            const rate = e.target.value;
                            const lbs = bolWeightAdd.lbs;
                            setBolWeightAdd({ lbs, rate, total: Number(lbs) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Total ($)</Label>
                          <div className="h-9 flex items-center px-3 bg-muted rounded-md text-sm font-semibold">${bolWeightAdd.total.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Cubic Feet Charges */}
                {bolChargeType === "cubic_feet" && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-lg border p-4 space-y-3">
                      <h4 className="font-semibold text-sm">Base Cubic Feet Charge</h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Cubic Feet</Label>
                          <Input type="number" value={bolCubicBase.cuft} onChange={(e) => {
                            const cuft = e.target.value;
                            const rate = bolCubicBase.rate;
                            setBolCubicBase({ cuft, rate, total: Number(cuft) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Rate per cu.ft ($)</Label>
                          <Input type="number" step="0.01" value={bolCubicBase.rate} onChange={(e) => {
                            const rate = e.target.value;
                            const cuft = bolCubicBase.cuft;
                            setBolCubicBase({ cuft, rate, total: Number(cuft) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Total ($)</Label>
                          <div className="h-9 flex items-center px-3 bg-muted rounded-md text-sm font-semibold">${bolCubicBase.total.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg border p-4 space-y-3">
                      <h4 className="font-semibold text-sm">Additional Cubic Feet Charge</h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Cubic Feet</Label>
                          <Input type="number" value={bolCubicAdd.cuft} onChange={(e) => {
                            const cuft = e.target.value;
                            const rate = bolCubicAdd.rate;
                            setBolCubicAdd({ cuft, rate, total: Number(cuft) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Rate per cu.ft ($)</Label>
                          <Input type="number" step="0.01" value={bolCubicAdd.rate} onChange={(e) => {
                            const rate = e.target.value;
                            const cuft = bolCubicAdd.cuft;
                            setBolCubicAdd({ cuft, rate, total: Number(cuft) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Total ($)</Label>
                          <div className="h-9 flex items-center px-3 bg-muted rounded-md text-sm font-semibold">${bolCubicAdd.total.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Hourly Charges */}
                {bolChargeType === "hourly" && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-lg border p-4 space-y-3">
                      <h4 className="font-semibold text-sm">Base Hourly Charge</h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Hours</Label>
                          <Input type="number" step="0.5" value={bolHourlyBase.hours} onChange={(e) => {
                            const hours = e.target.value;
                            const rate = bolHourlyBase.rate;
                            setBolHourlyBase({ hours, rate, total: Number(hours) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Rate per hour ($)</Label>
                          <Input type="number" step="0.01" value={bolHourlyBase.rate} onChange={(e) => {
                            const rate = e.target.value;
                            const hours = bolHourlyBase.hours;
                            setBolHourlyBase({ hours, rate, total: Number(hours) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Total ($)</Label>
                          <div className="h-9 flex items-center px-3 bg-muted rounded-md text-sm font-semibold">${bolHourlyBase.total.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg border p-4 space-y-3">
                      <h4 className="font-semibold text-sm">Additional Hourly Charge</h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Hours</Label>
                          <Input type="number" step="0.5" value={bolHourlyAdd.hours} onChange={(e) => {
                            const hours = e.target.value;
                            const rate = bolHourlyAdd.rate;
                            setBolHourlyAdd({ hours, rate, total: Number(hours) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Rate per hour ($)</Label>
                          <Input type="number" step="0.01" value={bolHourlyAdd.rate} onChange={(e) => {
                            const rate = e.target.value;
                            const hours = bolHourlyAdd.hours;
                            setBolHourlyAdd({ hours, rate, total: Number(hours) * Number(rate) || 0 });
                          }} className="text-sm" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Total ($)</Label>
                          <div className="h-9 flex items-center px-3 bg-muted rounded-md text-sm font-semibold">${bolHourlyAdd.total.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Extra Charges */}
                <div className="bg-white rounded-lg border p-4 space-y-3">
                  <h4 className="font-semibold text-sm">Extra Charges</h4>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Charge Name</Label>
                      <Input type="text" value={bolExtraName} onChange={(e) => setBolExtraName(e.target.value)} placeholder="e.g., Fuel Surcharge" className="text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Amount ($)</Label>
                      <Input type="number" step="0.01" value={bolExtraAmount} onChange={(e) => setBolExtraAmount(e.target.value)} className="text-sm" />
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (bolExtraName && bolExtraAmount) {
                            setBolExtras([...bolExtras, { name: bolExtraName, amount: Number(bolExtraAmount) }]);
                            setBolExtraName("");
                            setBolExtraAmount("");
                          }
                        }}
                        className="w-full"
                      >
                        Add Charge
                      </Button>
                    </div>
                  </div>
                  {bolExtras.length > 0 && (
                    <div className="space-y-1">
                      {bolExtras.map((extra, idx) => (
                        <div key={idx} className="flex justify-between items-center py-1 px-2 bg-muted/30 rounded text-sm">
                          <span>{extra.name}</span>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold">${extra.amount.toFixed(2)}</span>
                            <button
                              type="button"
                              onClick={() => setBolExtras(bolExtras.filter((_, i) => i !== idx))}
                              className="text-red-500 hover:text-red-700 text-xs"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                      <div className="flex justify-between items-center py-2 px-2 border-t font-semibold text-sm">
                        <span>Extras Total</span>
                        <span>${bolExtrasTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Summary */}
                <div className="bg-white rounded-lg border p-4 space-y-3">
                  <h4 className="font-semibold text-sm">Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-1">
                      <span className="text-muted-foreground">Main Charges</span>
                      <span className="font-semibold">${bolMainTotal.toFixed(2)}</span>
                    </div>
                    {bolExtrasTotal > 0 && (
                      <div className="flex justify-between py-1">
                        <span className="text-muted-foreground">Extra Charges</span>
                        <span className="font-semibold">${bolExtrasTotal.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between py-2 border-t font-bold text-base">
                      <span>Grand Total</span>
                      <span>${bolGrandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Partial Payments */}
                <div className="bg-white rounded-lg border p-4 space-y-3">
                  <h4 className="font-semibold text-sm">Partial Payments</h4>
                  <div className="flex gap-3">
                    <div className="flex-1 space-y-1">
                      <Label className="text-xs">Amount ($)</Label>
                      <Input type="number" step="0.01" value={bolPartialInput} onChange={(e) => setBolPartialInput(e.target.value)} className="text-sm" />
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (bolPartialInput) {
                            setBolPartialPayments([...bolPartialPayments, Number(bolPartialInput)]);
                            setBolPartialInput("");
                          }
                        }}
                      >
                        Add Payment
                      </Button>
                    </div>
                  </div>
                  {bolPartialPayments.length > 0 && (
                    <div className="space-y-1">
                      {bolPartialPayments.map((p, idx) => (
                        <div key={idx} className="flex justify-between items-center py-1 px-2 bg-muted/30 rounded text-sm">
                          <span>Payment #{idx + 1}</span>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold">${p.toFixed(2)}</span>
                            <button
                              type="button"
                              onClick={() => setBolPartialPayments(bolPartialPayments.filter((_, i) => i !== idx))}
                              className="text-red-500 hover:text-red-700 text-xs"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                      <div className="flex justify-between items-center py-2 px-2 border-t font-bold text-sm">
                        <span>Total Paid</span>
                        <span>${bolPartialTotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 px-2 bg-red-50 rounded text-sm">
                        <span className="font-semibold">Balance Due</span>
                        <span className="font-bold text-red-700">${bolBalanceDue.toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Final Payment at Delivery */}
                <div className="bg-white rounded-lg border p-4 space-y-3">
                  <h4 className="font-semibold text-sm">Final Payment (at Delivery)</h4>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Amount ($)</Label>
                      <Input type="number" step="0.01" value={bolFinalPayment.amount} onChange={(e) => setBolFinalPayment({ ...bolFinalPayment, amount: e.target.value })} className="text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Payment Method</Label>
                      <Input type="text" value={bolFinalPayment.method} onChange={(e) => setBolFinalPayment({ ...bolFinalPayment, method: e.target.value })} placeholder="Cash, Check, etc." className="text-sm" />
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant={bolFinalPayment.paid ? "default" : "outline"}
                        size="sm"
                        onClick={() => setBolFinalPayment({ ...bolFinalPayment, paid: !bolFinalPayment.paid })}
                        className="w-full"
                      >
                        {bolFinalPayment.paid ? "Paid ✓" : "Mark as Paid"}
                      </Button>
                    </div>
                  </div>
                  {bolFinalPayment.paid && (
                    <div className="text-sm text-green-700 bg-green-50 p-2 rounded">
                      Final payment of ${Number(bolFinalPayment.amount).toFixed(2)} received via {bolFinalPayment.method || "N/A"}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Carrier Info (pre-filled) */}
            <div className="bg-muted/30 rounded-lg p-4 space-y-4">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Carrier Information (One World Van Lines)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Name:</span> One World Van Lines</div>
                <div><span className="text-muted-foreground">Phone:</span> (660) 667-7770</div>
                <div><span className="text-muted-foreground">Address:</span> 2305 Belt Line Rd #120B, Carrollton, TX 75006</div>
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
