"use client";

import { useRouter } from "next/navigation";
import {
  createInvoice,
  updateInvoice,
  type InvoiceOut,
  type InvoicePayload,
  type InvoiceStatus,
  type AppliedRule,
} from "@/lib/actions/invoice.actions";
import { toast } from "sonner";
import { useState, useRef } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { Download, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

import InvoiceForm from "@/features/invoices/components/InvoiceForm";
import InvoicePreview, {
  downloadInvoicePdf,
  paginateInvoiceData,
  buildInvoiceFileName,
  type InvoicePreviewData,
} from "@/features/invoices/components/InvoicePreview";
import {
  type ProfileOut,
  type TaxOrChargeOut,
} from "@/lib/actions/settings.actions";

export interface InvoiceClientOption {
  id: number;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  billingAddress?: string;
  initial: string;
}

interface InvoiceCreatorClientProps {
  clients: InvoiceClientOption[];
  taxes: TaxOrChargeOut[];
  charges: TaxOrChargeOut[];
  profile?: ProfileOut | null;
  logoUrl?: string | null;
  themeColor?: string | null;
  initialInvoice?: InvoiceOut | null;
}

export default function InvoiceCreatorClient({
  clients,
  taxes,
  charges,
  profile,
  logoUrl,
  themeColor,
  initialInvoice,
}: InvoiceCreatorClientProps) {
  const isEditMode = Boolean(initialInvoice);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const documentRef = useRef<HTMLDivElement>(null);

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Colombo",
  });

  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const initialClientCompany = initialInvoice
    ? clients.find((c) => c.id === initialInvoice.client_id)?.company || ""
    : "";

  const initialItems =
    initialInvoice && initialInvoice.items?.length > 0
      ? initialInvoice.items.map((row) => ({
          name: row.item || "",
          qty: String(row.quantity ?? ""),
          rate: String(row.rate ?? ""),
          amount: String(row.amount ?? ""),
        }))
      : [{ name: "", qty: "", rate: "", amount: "" }];

  const initialTaxIds = initialInvoice
    ? taxes
        .filter((t) =>
          (initialInvoice.applied_taxes || []).some(
            (applied) => applied.name === t.name
          )
        )
        .map((t) => t.id)
    : taxes.filter((t) => t.is_default).map((t) => t.id);

  const initialChargeIds = initialInvoice
    ? charges
        .filter((c) =>
          (initialInvoice.applied_charges || []).some(
            (applied) => applied.name === c.name
          )
        )
        .map((c) => c.id)
    : charges.filter((c) => c.is_default).map((c) => c.id);

  const methods = useForm({
    defaultValues: {
      invoiceDate: initialInvoice?.issue_date || today,
      dueDate: initialInvoice?.due_date || "",
      invoiceId: initialInvoice?.invoice_no || "",
      client: initialClientCompany,
      items: initialItems,
      selectedTaxIds: initialTaxIds,
      selectedChargeIds: initialChargeIds,
    },
  });

  const handleSaveInvoice = (status: InvoiceStatus) => {
    methods.handleSubmit(async (formData) => {
      setSaveError(null);

      const selectedClient = clients.find((c) => c.company === formData.client);
      if (!selectedClient) {
        toast.error("Please select a client before saving.");
        return;
      }

      const invoiceNo = formData.invoiceId?.trim();
      if (!invoiceNo) {
        toast.error("Please enter an Invoice ID.");
        return;
      }

      const validItems = (formData.items || [])
        .filter((row: any) => row.name?.trim() !== "")
        .map((row: any) => {
          const qty = parseFloat(row.qty) || 0;
          const rate = parseFloat(row.rate) || 0;
          return {
            item: row.name.trim(),
            quantity: qty,
            rate,
            amount: Number((qty * rate).toFixed(2)),
          };
        });

      if (validItems.length === 0) {
        toast.error("Please add at least one item.");
        return;
      }

      const subtotal = Number(
        validItems.reduce((sum: number, i: any) => sum + i.amount, 0).toFixed(2)
      );

      const selectedTaxIds: number[] = formData.selectedTaxIds || [];
      const selectedChargeIds: number[] = formData.selectedChargeIds || [];

      const toAppliedRule = (rule: TaxOrChargeOut): AppliedRule => {
        const val = Number(rule.value) || 0;
        const amount =
          rule.value_type === "percentage" ? (subtotal * val) / 100 : val;
        return {
          name: rule.name,
          value: val,
          type: rule.value_type,
          amount: Number(amount.toFixed(2)),
        };
      };

      const applied_taxes = taxes
        .filter((t) => selectedTaxIds.includes(t.id))
        .map(toAppliedRule);

      const applied_charges = charges
        .filter((c) => selectedChargeIds.includes(c.id))
        .map(toAppliedRule);

      const tax_total = Number(
        applied_taxes.reduce((sum, t) => sum + Number(t.amount), 0).toFixed(2)
      );
      const charge_total = Number(
        applied_charges.reduce((sum, c) => sum + Number(c.amount), 0).toFixed(2)
      );
      const grand_total = Number((subtotal + tax_total + charge_total).toFixed(2));

      const payload: InvoicePayload = {
        client_id: selectedClient.id,
        invoice_no: invoiceNo,
        issue_date: formData.invoiceDate,
        due_date: formData.dueDate || null,
        status,
        subtotal,
        applied_taxes,
        tax_total,
        applied_charges,
        charge_total,
        grand_total,
        items: validItems,
      };

      setIsSaving(true);
      try {
        const res =
          isEditMode && initialInvoice
            ? await updateInvoice(initialInvoice.id, payload)
            : await createInvoice(payload);

        if (!res.success) {
          toast.error(res.error || "Failed to save invoice.");
          return;
        }
        toast.success(
          isEditMode
            ? `Invoice updated as ${status}!`
            : `Invoice saved as ${status}!`
        );
        router.push("/invoices");
      } finally {
        setIsSaving(false);
      }
    })();
  };

  // Build normalized preview data from live form values
  const watched = methods.watch();
  const watchedClient = clients.find((c) => c.company === watched.client);
  const watchedItems = (watched.items || []).map((item: any) => {
    const qty = parseFloat(item.qty) || 0;
    const rate = parseFloat(item.rate) || 0;
    return {
      name: item.name || "",
      qty: item.qty || "0",
      rate: item.rate || "0",
      amount: qty * rate,
    };
  });

  const liveSubtotal = watchedItems.reduce((sum, i) => sum + i.amount, 0);
  const calcRule = (rule: TaxOrChargeOut) => {
    const val = Number(rule.value) || 0;
    return rule.value_type === "percentage" ? (liveSubtotal * val) / 100 : val;
  };

  const liveTaxes = taxes
    .filter((t) => (watched.selectedTaxIds || []).includes(t.id))
    .map((t) => ({
      name: t.name,
      label: t.value_type === "percentage" ? `${t.value}%` : "Fixed",
      amount: calcRule(t),
    }));

  const liveCharges = charges
    .filter((c) => (watched.selectedChargeIds || []).includes(c.id))
    .map((c) => ({
      name: c.name,
      label: c.value_type === "percentage" ? `${c.value}%` : "Fixed",
      amount: calcRule(c),
    }));

  const livePreviewData: InvoicePreviewData = {
    invoiceId: watched.invoiceId || "",
    invoiceDate: watched.invoiceDate || "",
    dueDate: watched.dueDate || "",
    clientCompany: watched.client || "",
    contactPerson:
      watchedClient && watchedClient.contactName !== "—"
        ? watchedClient.contactName
        : "",
    billingAddress:
      watchedClient?.billingAddress && watchedClient.billingAddress !== "—"
        ? watchedClient.billingAddress
        : "",
    items: watchedItems,
    subtotal: liveSubtotal,
    taxes: liveTaxes,
    charges: liveCharges,
    grandTotal:
      liveSubtotal +
      liveTaxes.reduce((s, t) => s + t.amount, 0) +
      liveCharges.reduce((s, c) => s + c.amount, 0),
  };

  const totalPages = paginateInvoiceData(livePreviewData).length;
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const printInvoice = async () => {
    try {
      const fileName = buildInvoiceFileName(
        watched.client, // swap to profile?.business_name if you prefer your own business name
        watched.invoiceId
      );
      await downloadInvoicePdf(documentRef.current, fileName);
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF.");
    }
  };

  const PageControls = () => (
    <div className="flex items-center gap-3 text-sm text-foreground">
      <button
        type="button"
        disabled={safePage <= 1}
        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
        className="hover:bg-popover p-1 border border-border rounded-full bg-card disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <span>
        {safePage}/{totalPages}
      </span>
      <button
        type="button"
        disabled={safePage >= totalPages}
        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
        className="hover:bg-popover p-1 border border-border rounded-full bg-card disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <FormProvider {...methods}>
      <div className="flex h-[calc(100vh-2rem)] w-full relative">
        {/* Left Side: Form Panel */}
        <div
          className={`transition-all duration-500 ease-in-out flex-shrink-0 border-r border-border overflow-y-auto overflow-x-hidden no-scrollbar
            ${isCollapsed ? "w-0 opacity-0 border-none" : "w-[45%] opacity-100 pr-6"}
          `}
        >
          {saveError && (
            <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {saveError}
            </div>
          )}
          <InvoiceForm
            clients={clients}
            taxes={taxes}
            charges={charges}
            onSave={handleSaveInvoice}
            isSaving={isSaving}
            isEditMode={isEditMode}
          />
        </div>

        {/* SPLITTER BUTTON ANCHOR */}
        <div className="relative z-50 h-full flex items-center">
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`absolute w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 shadow-md transition-all duration-500 ease-in-out
              ${isCollapsed ? "left-[-32px]" : "left-[-16px]"}
            `}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Right Side: Live Preview Panel */}
        <div className="flex-1 flex flex-col relative pl-6 transition-all duration-500 overflow-y-auto no-scrollbar">
          <div className="flex items-center justify-between mb-6 h-11">
            <h2 className="text-xl font-medium text-foreground">
              {isCollapsed
                ? `Preview Invoice: ${watched.invoiceId || "Draft"}`
                : "Live Preview"}
            </h2>
            {isCollapsed && <PageControls />}
            <Button
              className="bg-primary rounded-full px-6 h-11 hover:bg-primary-hover text-primary-foreground font-medium"
              onClick={printInvoice}
            >
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
          </div>

          <InvoicePreview
            previewRef={documentRef}
            data={livePreviewData}
            profile={profile}
            logoUrl={logoUrl}
            themeColor={themeColor}
            currentPage={safePage}
          />

          <div className="flex items-center w-full justify-center my-6 h-11">
            <PageControls />
          </div>
        </div>
      </div>
    </FormProvider>
  );
}