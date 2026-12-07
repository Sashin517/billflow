"use client";

import { Building2 } from "lucide-react";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";
import { type ProfileOut } from "@/lib/actions/settings.actions";

export interface InvoicePreviewItem {
  name: string;
  qty: string | number;
  rate: string | number;
  amount: number;
}

export interface InvoicePreviewRule {
  name: string;
  label: string;
  amount: number;
}

export interface InvoicePreviewData {
  invoiceId: string;
  invoiceDate: string;
  dueDate: string;
  clientCompany: string;
  contactPerson: string;
  billingAddress: string;
  items: InvoicePreviewItem[];
  subtotal: number;
  taxes: InvoicePreviewRule[];
  charges: InvoicePreviewRule[];
  grandTotal: number;
}

export interface InvoicePageSlice {
  pageNumber: number;
  items: InvoicePreviewItem[];
  showTotals: boolean;
}

interface InvoicePreviewProps {
  previewRef?: React.RefObject<HTMLDivElement | null>;
  data: InvoicePreviewData;
  profile?: ProfileOut | null;
  logoUrl?: string | null;
  themeColor?: string | null;
  currentPage?: number;
}

const formatRs = (amount: number) =>
  `Rs. ${(Number(amount) || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  export function buildInvoiceFileName(
  companyName?: string | null,
  invoiceId?: string | null
): string {
  const sanitize = (str: string) =>
    str
      .trim()
      .replace(/[<>:"/\\|?*]+/g, "")
      .replace(/\s+/g, "_");

  const company = companyName ? sanitize(companyName) : "";
  const id = invoiceId ? sanitize(invoiceId) : "";

  const parts = [company, "Invoice", id].filter(Boolean);
  return parts.join("_") || "Invoice";
}

/**
 * Deterministically slices invoice items into A4-sized pages.
 */
export function paginateInvoiceData(
  data: InvoicePreviewData
): InvoicePageSlice[] {
  const items = data.items.length > 0 ? data.items : [];
  const extraRuleLines = data.taxes.length + data.charges.length;

  const PAGE1_MAX_ITEMS = 8;
  const PAGE1_MAX_WITH_TOTALS = Math.max(4, 6 - Math.floor(extraRuleLines / 2));
  const NEXT_MAX_ITEMS = 14;
  const NEXT_MAX_WITH_TOTALS = Math.max(8, 11 - Math.floor(extraRuleLines / 2));

  if (items.length <= PAGE1_MAX_WITH_TOTALS) {
    return [{ pageNumber: 1, items, showTotals: true }];
  }

  const pages: InvoicePageSlice[] = [];
  let cursor = 0;

  // Page 1
  const p1Slice = items.slice(0, PAGE1_MAX_ITEMS);
  cursor += p1Slice.length;
  pages.push({ pageNumber: 1, items: p1Slice, showTotals: false });

  // Subsequent pages
  while (cursor < items.length) {
    const remaining = items.length - cursor;
    if (remaining <= NEXT_MAX_WITH_TOTALS) {
      pages.push({
        pageNumber: pages.length + 1,
        items: items.slice(cursor),
        showTotals: true,
      });
      cursor = items.length;
    } else {
      pages.push({
        pageNumber: pages.length + 1,
        items: items.slice(cursor, cursor + NEXT_MAX_ITEMS),
        showTotals: false,
      });
      cursor += NEXT_MAX_ITEMS;
    }
  }

  // If all items fit exactly on the last page without room for totals, add a totals page
  if (!pages[pages.length - 1].showTotals) {
    pages.push({
      pageNumber: pages.length + 1,
      items: [],
      showTotals: true,
    });
  }

  return pages;
}

/**
 * Captures every `.invoice-pdf-page` inside the hidden print container into a multi-page A4 PDF.
 */
export async function downloadInvoicePdf(
  container: HTMLDivElement | null,
  fileName: string
) {
  if (!container) return;

  const pageNodes = Array.from(
    container.querySelectorAll<HTMLElement>(".invoice-pdf-page")
  );
  if (pageNodes.length === 0) return;

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  for (let i = 0; i < pageNodes.length; i++) {
    const canvas = await html2canvas(pageNodes[i], {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      windowWidth: 800,
    });

    const imgData = canvas.toDataURL("image/png");
    if (i > 0) pdf.addPage();
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
  }

  pdf.save(`${fileName || "invoice"}.pdf`);
}

function InvoicePageSheet({
  page,
  totalPages,
  data,
  profile,
  logoUrl,
  themeColor,
  isPrintClone = false,
}: {
  page: InvoicePageSlice;
  totalPages: number;
  data: InvoicePreviewData;
  profile?: ProfileOut | null;
  logoUrl?: string | null;
  themeColor?: string | null;
  isPrintClone?: boolean;
}) {
  const addressLine2 = [
    profile?.city,
    profile?.state_province,
    profile?.postal_code,
  ]
    .filter(Boolean)
    .join(", ");

  const contactParts = [
    profile?.contact_phones?.[0]?.number,
    profile?.website,
    profile?.email,
  ].filter(Boolean);

  const isFirstPage = page.pageNumber === 1;

  return (
    <div
      className={`${
        isPrintClone
          ? "invoice-pdf-page w-[800px] aspect-[1/1.414]"
          : "w-full max-w-[1000px] mx-auto aspect-[1/1.414] shrink-0 shadow-lg mt-2 transition-all duration-500"
      } bg-white text-black flex flex-col overflow-hidden overflow-y-auto no-scrollbar`}
    >
      {isFirstPage ? (
        <>
          {/* Dark Header Strip */}
          <div
            style={{ backgroundColor: themeColor || "#1A1A1A" }}
            className="text-white p-8 flex justify-between items-center"
          >
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-transparent rounded-md flex items-center justify-center text-white overflow-hidden p-1 shrink-0">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={profile?.business_name || "Business Logo"}
                    crossOrigin="anonymous"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Building2 className="w-8 h-8" />
                )}
              </div>
              <span className="text-xl font-medium tracking-wide">
                {profile?.business_name || "Your Company Name"}
              </span>
            </div>
            <div className="text-right text-sm text-gray-300">
              <p>{profile?.street_address || "123 Enterprise Way,"}</p>
              <p>{addressLine2 || "Sri Jayawardene Pura Kotte"}</p>
              <p>VAT-ID: {profile?.tax_number || "---"}</p>
            </div>
          </div>

          {/* Contact Strip */}
          <div className="bg-[#F4F4F4] text-xs text-center py-2 text-gray-600 border-b border-gray-200">
            {contactParts.length > 0
              ? `Contact us • ${contactParts.join(" • ")}`
              : "Contact us • +94 11 255 6815 • www.hotelname.lk • hotelname@acme.lk"}
          </div>
        </>
      ) : (
        /* Compact Continuation Header for Pages 2+ */
        <div
          style={{ backgroundColor: themeColor || "#1A1A1A" }}
          className="text-white px-8 py-4 flex justify-between items-center text-sm"
        >
          <span className="font-medium tracking-wide">
            {profile?.business_name || "Your Company Name"}
          </span>
          <span className="text-gray-300">
            Invoice ID: {data.invoiceId || "---"} • Page {page.pageNumber} of{" "}
            {totalPages}
          </span>
        </div>
      )}

      {/* Main Body */}
      <div className="p-12 flex-1 flex flex-col">
        {isFirstPage && (
          <>
            <h1 className="text-4xl font-normal tracking-wider mb-10 text-gray-900">
              INVOICE
            </h1>

            <div className="flex justify-between items-end mb-12">
              <div className="text-sm space-y-1">
                <p className="font-semibold text-gray-800">Bill To:</p>
                <p>
                  <span className="font-semibold text-gray-800">
                    Client Company:
                  </span>{" "}
                  {data.clientCompany || "---"}
                </p>
                <p>
                  <span className="font-semibold text-gray-800">
                    Contact Person:
                  </span>{" "}
                  {data.contactPerson || "---"}
                </p>
                <p className="max-w-[250px] mt-2">
                  <span className="font-semibold text-gray-800">
                    Billing Address:
                  </span>{" "}
                  {data.billingAddress || "---"}
                </p>
              </div>
              <div className="text-sm space-y-1 text-right">
                <p>
                  <span className="font-semibold text-gray-800">
                    Invoice ID:
                  </span>{" "}
                  {data.invoiceId || "---"}
                </p>
                <p>
                  <span className="font-semibold text-gray-800">Date:</span>{" "}
                  {data.invoiceDate || "---"}
                </p>
                <p>
                  <span className="font-semibold text-gray-800">Due Date:</span>{" "}
                  {data.dueDate || "---"}
                </p>
              </div>
            </div>
          </>
        )}

        {/* Dynamic Invoice Table */}
        {page.items.length > 0 && (
          <table className="w-full text-sm text-left mb-10">
            <thead className="bg-[#F4F4F4] border-b border-gray-200 font-semibold text-gray-800">
              <tr>
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4">Quantity</th>
                <th className="py-3 px-4">Rate</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {page.items.map((item, index) => (
                <tr key={index}>
                  <td className="py-4 px-4">{item.name || "---"}</td>
                  <td className="py-4 px-4">{item.qty || "0"}</td>
                  <td className="py-4 px-4">{item.rate || "0"}</td>
                  <td className="py-4 px-4 text-right">
                    {formatRs(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Totals Section (Only on the final page) */}
        {page.showTotals && (
          <div className="flex justify-end mt-auto">
            <div className="w-[300px] text-sm space-y-2 text-gray-700">
              <div className="flex justify-between">
                <p>Subtotal</p>
                <p>{formatRs(data.subtotal)}</p>
              </div>

              {data.taxes.map((tax, idx) => (
                <div
                  key={`preview-tax-${idx}`}
                  className="flex justify-between"
                >
                  <p>
                    {tax.name} ({tax.label})
                  </p>
                  <p>{formatRs(tax.amount)}</p>
                </div>
              ))}

              {data.charges.map((charge, idx) => (
                <div
                  key={`preview-charge-${idx}`}
                  className="flex justify-between"
                >
                  <p>
                    {charge.name} ({charge.label})
                  </p>
                  <p>{formatRs(charge.amount)}</p>
                </div>
              ))}

              <div className="border-t border-black pt-2 mt-2 flex justify-between font-bold text-black text-base">
                <p>GRAND TOTAL:</p>
                <p>{formatRs(data.grandTotal)}</p>
              </div>
            </div>
          </div>
        )}

        {/* Subtle Page Footer when multi-page */}
        {totalPages > 1 && (
          <div className="mt-6 pt-3 border-t border-gray-100 text-right text-xs text-gray-400">
            Page {page.pageNumber} of {totalPages}
          </div>
        )}
      </div>
    </div>
  );
}

export default function InvoicePreview({
  previewRef,
  data,
  profile,
  logoUrl,
  themeColor,
  currentPage = 1,
}: InvoicePreviewProps) {
  const pages = paginateInvoiceData(data);
  const safePage = Math.min(Math.max(1, currentPage), pages.length);
  const activePage = pages[safePage - 1];

  return (
    <>
      {/* Visible Active Page */}
      <InvoicePageSheet
        page={activePage}
        totalPages={pages.length}
        data={data}
        profile={profile}
        logoUrl={logoUrl}
        themeColor={themeColor}
      />

      {/* Hidden Off-Screen Stack for Full Multi-Page PDF Export */}
      {previewRef && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className="fixed -left-[9999px] top-0 pointer-events-none"
        >
          {pages.map((p) => (
            <InvoicePageSheet
              key={`pdf-page-${p.pageNumber}`}
              page={p}
              totalPages={pages.length}
              data={data}
              profile={profile}
              logoUrl={logoUrl}
              themeColor={themeColor}
              isPrintClone
            />
          ))}
        </div>
      )}
    </>
  );
}