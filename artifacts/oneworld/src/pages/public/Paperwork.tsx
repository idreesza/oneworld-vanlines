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
  // Extra charges with dropdown: type, rate, count
  const [bolExtras, setBolExtras] = useState<Array<{ type: string; rate: number; count: number; total: number }>>([]);
  const [bolExtraType, setBolExtraType] = useState("");
  const [bolExtraRate, setBolExtraRate] = useState("");
  const [bolExtraCount, setBolExtraCount] = useState("");
  const [bolDepositAmount, setBolDepositAmount] = useState("");
  const [bolDepositMethod, setBolDepositMethod] = useState("");
  const [bolPartialPayments, setBolPartialPayments] = useState<number[]>([]);
  const [bolPartialInput, setBolPartialInput] = useState("");
  const [bolFinalPayment, setBolFinalPayment] = useState({ amount: "", method: "", paid: false });
  const [bolFinalPaymentCode, setBolFinalPaymentCode] = useState("");
  const [bolFinalPaymentCodeError, setBolFinalPaymentCodeError] = useState("");
  // Customer agreement initials
  const [bolCustomerAgreementInitial, setBolCustomerAgreementInitial] = useState("");
  const [bolCustomerAgreementDate, setBolCustomerAgreementDate] = useState("");
  // Notice section
  const [bolTotalEstimate, setBolTotalEstimate] = useState("");
  const [bolSpaceReserved, setBolSpaceReserved] = useState("");
  // Delivery acknowledgment
  const [bolDeliveryAcknowledged, setBolDeliveryAcknowledged] = useState(false);
  const [bolDeliverySignature, setBolDeliverySignature] = useState("");
  const [bolDeliverySignatureType, setBolDeliverySignatureType] = useState<"drawn" | "typed">("drawn");
  const [bolDeliveryDate, setBolDeliveryDate] = useState("");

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
  const bolExtrasTotal = bolExtras.reduce((sum, e) => sum + e.total, 0);
  const bolGrandTotal = bolMainTotal + bolExtrasTotal;
  const bolDepositAmt = Number(bolDepositAmount) || 0;
  const bolPartialTotal = bolPartialPayments.reduce((sum, p) => sum + p, 0);
  const bolBalanceDue = bolGrandTotal - bolDepositAmt - bolPartialTotal;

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
    if (selectedFormData.id === "bill_of_lading" && bolDeliveryAcknowledged && !bolDeliverySignature) {
      toast({ title: "Delivery signature required", description: "Please provide the delivery signature.", variant: "destructive" });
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
        deposit_amount: bolDepositAmt,
        deposit_method: bolDepositMethod,
        partial_payments: bolPartialPayments,
        partial_total: bolPartialTotal,
        balance_due: bolBalanceDue,
        final_payment: bolFinalPayment,
        customer_agreement_initial: bolCustomerAgreementInitial,
        customer_agreement_date: bolCustomerAgreementDate,
        total_estimate: bolTotalEstimate,
        space_reserved: bolSpaceReserved,
        delivery_acknowledged: bolDeliveryAcknowledged,
        delivery_signature: bolDeliverySignature,
        delivery_signature_type: bolDeliverySignatureType,
        delivery_date: bolDeliveryDate,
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
    setBolExtraType("");
    setBolExtraRate("");
    setBolExtraCount("");
    setBolDepositAmount("");
    setBolDepositMethod("");
    setBolPartialPayments([]);
    setBolPartialInput("");
    setBolFinalPayment({ amount: "", method: "", paid: false });
    setBolFinalPaymentCode("");
    setBolFinalPaymentCodeError("");
    setBolCustomerAgreementInitial("");
    setBolCustomerAgreementDate("");
    setBolTotalEstimate("");
    setBolSpaceReserved("");
    setBolDeliveryAcknowledged(false);
    setBolDeliverySignature("");
    setBolDeliveryDate("");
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

        <div className="mb-4">
        <Link href="/paperwork/bill-of-lading" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <FileText className="w-4 h-4" /> Go to Bill of Lading (full page) →
        </Link>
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

                {/* Extra Charges with Dropdown */}
                <div className="bg-white rounded-lg border p-4 space-y-3">
                  <h4 className="font-semibold text-sm">Extra Charges</h4>
                  <div className="grid grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Charge Type</Label>
                      <select
                        value={bolExtraType}
                        onChange={(e) => setBolExtraType(e.target.value)}
                        className="w-full px-3 py-2 border rounded-md text-sm bg-white"
                      >
                        <option value="">Select...</option>
                        <option value="Stairs">Stairs</option>
                        <option value="Long Carry">Long Carry</option>
                        <option value="Shuttle">Shuttle</option>
                        <option value="Misc or Bulky Item">Misc or Bulky Item</option>
                        <option value="Extra Stop">Extra Stop</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Rate ($)</Label>
                      <Input type="number" step="0.01" value={bolExtraRate} onChange={(e) => setBolExtraRate(e.target.value)} className="text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Count</Label>
                      <Input type="number" value={bolExtraCount} onChange={(e) => setBolExtraCount(e.target.value)} className="text-sm" />
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (bolExtraType && bolExtraRate && bolExtraCount) {
                            const rate = Number(bolExtraRate);
                            const count = Number(bolExtraCount);
                            setBolExtras([...bolExtras, { type: bolExtraType, rate, count, total: rate * count }]);
                            setBolExtraType("");
                            setBolExtraRate("");
                            setBolExtraCount("");
                          }
                        }}
                        className="w-full"
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                  {bolExtras.length > 0 && (
                    <div className="space-y-1">
                      {bolExtras.map((extra, idx) => (
                        <div key={idx} className="flex justify-between items-center py-1 px-2 bg-muted/30 rounded text-sm">
                          <span>{extra.type}</span>
                          <span className="text-muted-foreground">{extra.count} x ${extra.rate.toFixed(2)}</span>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold">${extra.total.toFixed(2)}</span>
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
                      <span className="text-muted-foreground">Main Charges / Grand Total</span>
                      <span className="font-semibold">${bolGrandTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-muted-foreground">Deposit Amount</span>
                      <span className="font-semibold text-red-600">-${bolDepositAmt.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-muted-foreground">Partial Payments</span>
                      <span className="font-semibold text-red-600">-${bolPartialTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-t font-bold text-base bg-red-50 rounded px-2 -mx-2 mt-1">
                      <span>Balance Due</span>
                      <span className="text-red-700">${bolBalanceDue.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Deposit Amount */}
                <div className="bg-white rounded-lg border p-4 space-y-3">
                  <h4 className="font-semibold text-sm">Deposit</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Deposit Amount ($)</Label>
                      <Input type="number" step="0.01" value={bolDepositAmount} onChange={(e) => setBolDepositAmount(e.target.value)} className="text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">How Collected</Label>
                      <Input type="text" value={bolDepositMethod} onChange={(e) => setBolDepositMethod(e.target.value)} placeholder="Cash, Check, Credit Card, etc." className="text-sm" />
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
                    </div>
                  )}
                </div>

                {/* Final Payment */}
                <div className="bg-white rounded-lg border p-4 space-y-3">
                  <h4 className="font-semibold text-sm">Final Payment</h4>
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
                        onClick={() => {
                          if (!bolFinalPayment.paid) {
                            if (bolFinalPaymentCode !== "1513") {
                              setBolFinalPaymentCodeError("Authorization code 1513 required");
                              return;
                            }
                            setBolFinalPaymentCodeError("");
                            setBolFinalPayment({ ...bolFinalPayment, paid: true });
                          } else {
                            setBolFinalPayment({ ...bolFinalPayment, paid: false });
                            setBolFinalPaymentCodeError("");
                          }
                        }}
                        className="w-full"
                      >
                        {bolFinalPayment.paid ? "Paid ✓" : "Mark as Paid"}
                      </Button>
                    </div>
                  </div>
                  {!bolFinalPayment.paid && (
                    <div className="space-y-1">
                      <Label className="text-xs">Authorization Code</Label>
                      <Input
                        type="text"
                        value={bolFinalPaymentCode}
                        onChange={(e) => {
                          setBolFinalPaymentCode(e.target.value);
                          setBolFinalPaymentCodeError("");
                        }}
                        placeholder="Enter code 1513 to authorize"
                        className="text-sm"
                      />
                      {bolFinalPaymentCodeError && (
                        <p className="text-xs text-red-600">{bolFinalPaymentCodeError}</p>
                      )}
                    </div>
                  )}
                  {bolFinalPayment.paid && (
                    <div className="text-sm text-green-700 bg-green-50 p-2 rounded">
                      Final payment of ${Number(bolFinalPayment.amount).toFixed(2)} received via {bolFinalPayment.method || "N/A"}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Customer Agreement — Initials */}
            {selectedFormData?.id === "bill_of_lading" && (
              <div className="bg-white rounded-lg border p-4 space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider border-b pb-2">Customer Agreement</h3>
                <div className="text-sm text-muted-foreground leading-relaxed space-y-3">
                  <p>1. FORM OF PAYMENT: Upon booking a 10% deposit is required to be paid in the form of credit card (Visa, Mastercard, Amex), cashier's check or money order. Prior to pickup 50-70% of the balance is due in the form of cashiers check, cash, postal money order. At delivery the balance is due prior to unloading in the form of Cash or Post Office Money Order Only. The Carrier reserves the right to collect up to 100% of balance due prior to the goods leaving the origin state. Payment in FULL of all charges is required before delivery and prior to unloading — Subject to the 110% law, if applicable. All charges are based on full tariff rates.</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Customer Initials</Label>
                    <Input type="text" value={bolCustomerAgreementInitial} onChange={(e) => setBolCustomerAgreementInitial(e.target.value)} placeholder="Type initials" className="text-sm font-serif italic" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Date</Label>
                    <Input type="date" value={bolCustomerAgreementDate} onChange={(e) => setBolCustomerAgreementDate(e.target.value)} className="text-sm" />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">By providing initials, the customer agrees to all terms above.</p>
              </div>
            )}

            {/* Notice — Estimate & Space + Agreement Text */}
            {selectedFormData?.id === "bill_of_lading" && (
              <div className="bg-white rounded-lg border p-4 space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider border-b pb-2">Notice</h3>

                {/* Worker fields: Total Estimate + Space/Weight Reserved */}
                <div className="grid grid-cols-2 gap-3 bg-muted/30 p-3 rounded-lg">
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Total Estimated Charges</Label>
                    <Input type="number" step="0.01" value={bolTotalEstimate} onChange={(e) => setBolTotalEstimate(e.target.value)} placeholder="$" className="text-sm" />
                    <p className="text-xs text-muted-foreground">(estimates are not guaranteed)</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Space / Weight Reserved</Label>
                    <Input type="text" value={bolSpaceReserved} onChange={(e) => setBolSpaceReserved(e.target.value)} placeholder="Cu. Ft. or lbs" className="text-sm" />
                    <p className="text-xs text-muted-foreground">(minimum charge calculation)</p>
                  </div>
                </div>

                {/* Agreement text */}
                <div className="text-sm text-muted-foreground leading-relaxed space-y-3">
                  <p>2. NOTICE: By this reference the bill of lading and order for service and all their terms, conditions, and estimated charges are combined and incorporated by reference in accordance with 49 CFR §375.505(a). The total estimated charges for service is not a guarantee of the final total actual charges — which may increase or decrease based upon actual services performed, quantity of items shipped, accessorial services, destination services, and/or weight of shipment.</p>
                  <p>3. DISCLOSURES: Packing materials/labor are not included and will be charged extra per items ordered on the packing materials list. The space reservation option, if selected by shipper, will be used to determine line haul charges. Bill of Lading is the controlling shipping contract. All charges including additional services will be charged based on the full tariff rates. See reverse side for important information including arbitration information.</p>
                  <p><strong>Agreed pickup/delivery periods:</strong> Pickup and delivery dates are not guaranteed unless the optional Premium Guaranteed Service (P.G.S.) is purchased. Standard Service (S.S.) period is up to a maximum of thirty business weekdays, not including storage time, beginning on the first date indicated as available for delivery (not the date of pickup). The date above indicated as "1st available for delivery" is the first date of the delivery window and not the promised delivery date. Estimated delivery period is up to thirty business days from date indicated as first available for delivery.</p>
                  <p><strong>Filing of claims:</strong> Carrier shall not be liable for the loss or damage of any goods unless the claim is made in writing supported by proof of ownership, value, and weight. As a condition precedent, all outstanding monies due to the carrier must be paid in full before any claim can be made. Claims must be filed within 9 months of delivery or demand thereof is refused and must be limited to the destination descriptions of damages for each item on the inventory logs. All damages and missing items must be noted on the inventory logs. Damage indications must specify each item damaged at the time of delivery. Shipper or agent has full authority to order services and enter into agreement.</p>
                  <p><strong>Special Services:</strong> Shipper will be notified of final charges prior to delivery and while in transit. On interstate moves an 18 wheeler may be used to deliver the property. If destination address does not have access for an 18 wheeler the shipper will be required to pay for shuttle service. Full re-handling/delivery fees are applied when the carrier must make a second attempt to deliver the property if for any reason the shipper did not accept delivery on the first attempt. For all estimates there may be additional charges for flights of stairs, elevators, extra drop-offs or pick-ups, re-delivery, long carriers, and shuttles for residences in restrictive areas.</p>
                </div>

                <div className="bg-primary/5 rounded-lg p-3 border border-primary/10">
                  <p className="text-sm font-semibold text-primary mb-2">TO BE SIGNED PRIOR TO SERVICES BEGINNING:</p>
                  <p className="text-sm text-muted-foreground">I acknowledge, have read, and agree to all the terms and conditions on both sides of this bill of lading contract and order for service. I have received the arbitration information and the booklet: <em>Your Rights and Responsibilities When You Move</em> and pamphlet <em>Ready To Move</em>. I agree to pay for the total charges for moving services. I approved the total estimated charges prior to the moving services beginning and give permission for the moving company to begin services.</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Customer Initials</Label>
                    <Input type="text" value={bolCustomerAgreementInitial} onChange={(e) => setBolCustomerAgreementInitial(e.target.value)} placeholder="Type initials" className="text-sm font-serif italic" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Date</Label>
                    <Input type="date" value={bolCustomerAgreementDate} onChange={(e) => setBolCustomerAgreementDate(e.target.value)} className="text-sm" />
                  </div>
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

            {/* Delivery Acknowledgment */}
            {selectedFormData?.id === "bill_of_lading" && (
              <div className="bg-white rounded-lg border p-4 space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider border-b pb-2">Delivery Acknowledgment</h3>
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="delivery_ack"
                    checked={bolDeliveryAcknowledged}
                    onChange={(e) => setBolDeliveryAcknowledged(e.target.checked)}
                    className="w-4 h-4 mt-1 rounded border-gray-300"
                  />
                  <div className="space-y-2 flex-1">
                    <Label htmlFor="delivery_ack" className="text-sm font-normal">
                      The shipper hereby acknowledges that the shipment was received in apparently good condition <strong>except</strong> as noted on the inventory list. Furthermore, the shipper acknowledges that all the services that were ordered have been performed, have been fully satisfied, and the truck was inspected and nothing was left behind. Shipper and/or agent has full authority to accept the shipment and enter into this agreement.
                    </Label>
                    {bolDeliveryAcknowledged && (
                      <div className="space-y-3 pt-2">
                        <SignatureCanvas
                          label="Customer's Signature at Delivery *"
                          onChange={(sig, type) => { setBolDeliverySignature(sig); setBolDeliverySignatureType(type); }}
                          value={bolDeliverySignature}
                          signatureType={bolDeliverySignatureType}
                        />
                        <div className="space-y-1">
                          <Label className="text-xs font-medium">Date</Label>
                          <Input type="date" value={bolDeliveryDate} onChange={(e) => setBolDeliveryDate(e.target.value)} className="text-sm" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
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
