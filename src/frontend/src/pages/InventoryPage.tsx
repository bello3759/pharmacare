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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  PackageOpen,
  Pencil,
  Pill,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  addMedicine,
  deleteMedicine,
  getMedicines,
  updateMedicine,
} from "../store/storage";
import type { Medicine } from "../store/types";

const CATEGORIES = [
  "Antibiotics",
  "Painkillers",
  "Vitamins",
  "Antifungals",
  "Antihistamines",
  "Antidiabetics",
  "Antihypertensives",
  "Supplements",
  "Other",
];

function getDaysUntilExpiry(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(dateStr);
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil(
    (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
}

function getRowClass(med: Medicine): string {
  const days = getDaysUntilExpiry(med.expiryDate);
  if (days <= 0) return "row-expired";
  if (days <= 7) return "row-expired";
  if (days <= 30) return "row-expiring-soon";
  if (med.quantity <= med.reorderLevel) return "row-low-stock";
  return "";
}

function getStatusBadge(med: Medicine) {
  const days = getDaysUntilExpiry(med.expiryDate);
  if (days <= 0) {
    return (
      <span className="badge-expired rounded-full px-2 py-0.5 text-xs font-semibold">
        Expired
      </span>
    );
  }
  if (days <= 7) {
    return (
      <span className="badge-expired rounded-full px-2 py-0.5 text-xs font-semibold">
        Exp. in {days}d
      </span>
    );
  }
  if (days <= 30) {
    return (
      <span className="badge-expiring-soon rounded-full px-2 py-0.5 text-xs font-semibold">
        Exp. in {days}d
      </span>
    );
  }
  if (med.quantity <= med.reorderLevel) {
    return (
      <span className="badge-low-stock rounded-full px-2 py-0.5 text-xs font-semibold">
        Low Stock
      </span>
    );
  }
  return (
    <Badge variant="secondary" className="text-xs">
      OK
    </Badge>
  );
}

const emptyForm = {
  name: "",
  category: "Antibiotics",
  price: "",
  costPrice: "",
  quantity: "",
  reorderLevel: "",
  expiryDate: "",
};

export default function InventoryPage() {
  const [medicines, setMedicines] = useState<Medicine[]>(getMedicines);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<typeof emptyForm>(emptyForm);

  function refresh() {
    setMedicines(getMedicines());
  }

  const filtered = useMemo(() => {
    return medicines.filter((m) => {
      const matchSearch =
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.category.toLowerCase().includes(search.toLowerCase());
      const matchCat =
        categoryFilter === "all" || m.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [medicines, search, categoryFilter]);

  function openAdd() {
    setEditingMedicine(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(med: Medicine) {
    setEditingMedicine(med);
    setForm({
      name: med.name,
      category: med.category,
      price: String(med.price),
      costPrice: String(med.costPrice),
      quantity: String(med.quantity),
      reorderLevel: String(med.reorderLevel),
      expiryDate: med.expiryDate,
    });
    setDialogOpen(true);
  }

  function handleSave() {
    if (!form.name.trim() || !form.expiryDate) {
      toast.error("Please fill all required fields");
      return;
    }
    const data = {
      name: form.name.trim(),
      category: form.category,
      price: Number.parseFloat(form.price) || 0,
      costPrice: Number.parseFloat(form.costPrice) || 0,
      quantity: Number.parseInt(form.quantity) || 0,
      reorderLevel: Number.parseInt(form.reorderLevel) || 10,
      expiryDate: form.expiryDate,
    };

    if (editingMedicine) {
      updateMedicine({ ...data, id: editingMedicine.id });
      toast.success("Medicine updated successfully");
    } else {
      addMedicine(data);
      toast.success("Medicine added successfully");
    }
    setDialogOpen(false);
    refresh();
  }

  function handleDelete(id: number) {
    deleteMedicine(id);
    toast.success("Medicine deleted");
    setDeleteId(null);
    refresh();
  }

  const categories = Array.from(new Set(medicines.map((m) => m.category)));

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Medicine Inventory
          </h2>
          <p className="text-sm text-muted-foreground">
            {medicines.length} medicines • {filtered.length} shown
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add Medicine
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search medicines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs">
        <span className="flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-sm"
            style={{ background: "oklch(0.95 0.05 27)" }}
          />
          Expired / ≤7 days
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-sm"
            style={{ background: "oklch(0.96 0.06 75)" }}
          />
          Expiring ≤30 days
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-sm"
            style={{ background: "oklch(0.97 0.04 45)" }}
          />
          Low stock
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border shadow-xs">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left">
              <th className="px-4 py-3 font-semibold text-foreground">Name</th>
              <th className="px-4 py-3 font-semibold text-foreground">
                Category
              </th>
              <th className="px-4 py-3 text-right font-semibold text-foreground">
                Price
              </th>
              <th className="px-4 py-3 text-right font-semibold text-foreground">
                Cost
              </th>
              <th className="px-4 py-3 text-right font-semibold text-foreground">
                Qty
              </th>
              <th className="px-4 py-3 text-right font-semibold text-foreground">
                Reorder
              </th>
              <th className="px-4 py-3 font-semibold text-foreground">
                Expiry
              </th>
              <th className="px-4 py-3 font-semibold text-foreground">
                Status
              </th>
              <th className="px-4 py-3 font-semibold text-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-12 text-center text-muted-foreground"
                >
                  <Pill className="mx-auto mb-2 h-8 w-8 opacity-30" />
                  No medicines found
                </td>
              </tr>
            ) : (
              filtered.map((med) => {
                const days = getDaysUntilExpiry(med.expiryDate);
                return (
                  <tr
                    key={med.id}
                    className={cn(
                      "transition-colors hover:bg-muted/30",
                      getRowClass(med),
                    )}
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {med.name}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="text-xs">
                        {med.category}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      ${med.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      ${med.costPrice.toFixed(2)}
                    </td>
                    <td
                      className={cn(
                        "px-4 py-3 text-right font-bold",
                        med.quantity <= med.reorderLevel
                          ? "text-orange-600"
                          : "text-foreground",
                      )}
                    >
                      {med.quantity}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {med.reorderLevel}
                    </td>
                    <td
                      className={cn(
                        "px-4 py-3",
                        days <= 30 && days >= 0
                          ? "font-semibold text-yellow-700"
                          : days < 0
                            ? "font-semibold text-red-600"
                            : "text-muted-foreground",
                      )}
                    >
                      {med.expiryDate}
                    </td>
                    <td className="px-4 py-3">{getStatusBadge(med)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEdit(med)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => setDeleteId(med.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pill className="h-5 w-5 text-primary" />
              {editingMedicine ? "Edit Medicine" : "Add New Medicine"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="med-name">Medicine Name *</Label>
                <Input
                  id="med-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Amoxicillin 500mg"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="med-category">Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="med-expiry">Expiry Date *</Label>
                <Input
                  id="med-expiry"
                  type="date"
                  value={form.expiryDate}
                  onChange={(e) =>
                    setForm({ ...form, expiryDate: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="med-price">Selling Price ($)</Label>
                <Input
                  id="med-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="0.00"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="med-cost">Cost Price ($)</Label>
                <Input
                  id="med-cost"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.costPrice}
                  onChange={(e) =>
                    setForm({ ...form, costPrice: e.target.value })
                  }
                  placeholder="0.00"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="med-qty">Quantity</Label>
                <Input
                  id="med-qty"
                  type="number"
                  min="0"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                  placeholder="0"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="med-reorder">Reorder Level</Label>
                <Input
                  id="med-reorder"
                  type="number"
                  min="0"
                  value={form.reorderLevel}
                  onChange={(e) =>
                    setForm({ ...form, reorderLevel: e.target.value })
                  }
                  placeholder="10"
                  className="mt-1"
                />
              </div>
            </div>
            {form.price && form.costPrice && (
              <div className="rounded-lg bg-muted/40 p-3 text-sm">
                <span className="text-muted-foreground">Profit margin: </span>
                <span className="font-semibold text-green-600">
                  $
                  {(
                    Number.parseFloat(form.price) -
                    Number.parseFloat(form.costPrice)
                  ).toFixed(2)}{" "}
                  (
                  {form.price && form.costPrice
                    ? (
                        ((Number.parseFloat(form.price) -
                          Number.parseFloat(form.costPrice)) /
                          Number.parseFloat(form.price)) *
                        100
                      ).toFixed(1)
                    : 0}
                  %)
                </span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {editingMedicine ? "Save Changes" : "Add Medicine"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Medicine
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this medicine? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId !== null && handleDelete(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
