import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileText,
  Pill,
  ShoppingCart,
  Upload,
} from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import {
  exportAllData,
  getMedicines,
  getSales,
  restoreAllData,
} from "../store/storage";

function downloadCSV(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function downloadJSON(filename: string, content: string) {
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsv(val: string | number | undefined): string {
  if (val === undefined || val === null) return "";
  const str = String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function ExportPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function exportInventory() {
    const medicines = getMedicines();
    const headers = [
      "ID",
      "Name",
      "Category",
      "Selling Price",
      "Cost Price",
      "Quantity",
      "Reorder Level",
      "Expiry Date",
    ];
    const rows = medicines.map((m) => [
      m.id,
      m.name,
      m.category,
      m.price,
      m.costPrice,
      m.quantity,
      m.reorderLevel,
      m.expiryDate,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");
    const date = new Date().toISOString().split("T")[0];
    downloadCSV(`pharmacare-inventory-${date}.csv`, csvContent);
    toast.success("Inventory exported successfully");
  }

  function exportSales() {
    const sales = getSales();
    const headers = [
      "Sale ID",
      "Date",
      "Customer",
      "Items Count",
      "Revenue",
      "Cost",
      "Profit",
    ];
    const rows = sales.map((s) => [
      s.id,
      s.date,
      s.customerName,
      s.items.length,
      s.totalRevenue.toFixed(2),
      s.totalCost.toFixed(2),
      s.totalProfit.toFixed(2),
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");
    const date = new Date().toISOString().split("T")[0];
    downloadCSV(`pharmacare-sales-${date}.csv`, csvContent);
    toast.success("Sales exported successfully");
  }

  function exportSalesDetailed() {
    const sales = getSales();
    const headers = [
      "Sale ID",
      "Date",
      "Customer",
      "Medicine",
      "Qty",
      "Unit Price",
      "Unit Cost",
      "Line Revenue",
      "Line Profit",
    ];
    const rows: (string | number)[][] = [];
    for (const sale of sales) {
      for (const item of sale.items) {
        rows.push([
          sale.id,
          sale.date,
          sale.customerName,
          item.medicineName,
          item.quantity,
          item.unitPrice.toFixed(2),
          item.unitCost.toFixed(2),
          (item.unitPrice * item.quantity).toFixed(2),
          ((item.unitPrice - item.unitCost) * item.quantity).toFixed(2),
        ]);
      }
    }
    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");
    const date = new Date().toISOString().split("T")[0];
    downloadCSV(`pharmacare-sales-detailed-${date}.csv`, csvContent);
    toast.success("Detailed sales exported successfully");
  }

  function backupData() {
    const data = exportAllData();
    const date = new Date().toISOString().split("T")[0];
    downloadJSON(`pharmacare-backup-${date}.json`, data);
    toast.success("Backup created successfully");
  }

  function handleRestore(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        restoreAllData(json);
        toast.success("Data restored successfully! Refresh the page.");
        setTimeout(() => window.location.reload(), 1500);
      } catch {
        toast.error(
          "Invalid backup file. Please use a valid PharmaCare backup.",
        );
      }
    };
    reader.readAsText(file);

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const exportOptions = [
    {
      title: "Export Inventory",
      description: "Download all medicines as a CSV spreadsheet",
      icon: Pill,
      color: "text-primary",
      bg: "bg-primary/10",
      action: exportInventory,
      buttonLabel: "Export Inventory CSV",
    },
    {
      title: "Export Sales Summary",
      description: "Download sales by transaction as CSV",
      icon: ShoppingCart,
      color: "text-blue-600",
      bg: "bg-blue-50",
      action: exportSales,
      buttonLabel: "Export Sales CSV",
    },
    {
      title: "Export Detailed Sales",
      description: "Download line-by-line sales data as CSV",
      icon: FileText,
      color: "text-purple-600",
      bg: "bg-purple-50",
      action: exportSalesDetailed,
      buttonLabel: "Export Detailed CSV",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Export & Backup</h2>
        <p className="text-sm text-muted-foreground">
          Download your data or create a full backup
        </p>
      </div>

      {/* Export options */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Export Data
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exportOptions.map((opt) => {
            const Icon = opt.icon;
            return (
              <Card
                key={opt.title}
                className="border-border shadow-xs hover:shadow-green-sm transition-shadow"
              >
                <CardHeader className="pb-3">
                  <div className={`mb-3 w-fit rounded-xl p-3 ${opt.bg}`}>
                    <Icon className={`h-6 w-6 ${opt.color}`} />
                  </div>
                  <CardTitle className="text-base">{opt.title}</CardTitle>
                  <CardDescription className="text-sm">
                    {opt.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={opt.action}
                    variant="outline"
                    className="w-full gap-2 border-border hover:bg-muted/40"
                  >
                    <Download className="h-4 w-4" />
                    {opt.buttonLabel}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Backup & Restore */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Backup & Restore
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Backup */}
          <Card className="border-border shadow-xs hover:shadow-green-sm transition-shadow">
            <CardHeader className="pb-3">
              <div className="mb-3 w-fit rounded-xl bg-green-50 p-3">
                <Database className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle className="text-base">Full Backup</CardTitle>
              <CardDescription>
                Download a complete JSON backup of all data: medicines, sales,
                customers, suppliers, and payments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={backupData}
                className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Download className="h-4 w-4" />
                Download Backup
              </Button>
            </CardContent>
          </Card>

          {/* Restore */}
          <Card className="border-destructive/20 shadow-xs hover:shadow-sm transition-shadow">
            <CardHeader className="pb-3">
              <div className="mb-3 w-fit rounded-xl bg-destructive/10 p-3">
                <Upload className="h-6 w-6 text-destructive" />
              </div>
              <CardTitle className="text-base">Restore from Backup</CardTitle>
              <CardDescription>
                Upload a PharmaCare JSON backup file to restore all data.{" "}
                <span className="font-semibold text-destructive">
                  Warning: This will overwrite all current data!
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleRestore}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full gap-2 border-destructive/40 text-destructive hover:bg-destructive/10"
              >
                <Upload className="h-4 w-4" />
                Choose Backup File
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tips */}
      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          Data Management Tips
        </h3>
        <ul className="space-y-1.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
            Create regular backups to prevent data loss (weekly recommended)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
            CSV exports can be opened in Excel, Google Sheets, or LibreOffice
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
            Store backups on external drives or cloud storage for safety
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
            Restoring a backup will reload the page automatically
          </li>
        </ul>
      </div>
    </div>
  );
}
