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
import { format, parseISO } from "date-fns";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
  User,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  addPurchase,
  addSupplier,
  deleteSupplier,
  getMedicines,
  getPurchases,
  getSuppliers,
  updateSupplier,
} from "../store/storage";
import type { Purchase, PurchaseItem, Supplier } from "../store/types";

const emptySupplierForm = {
  name: "",
  contactPerson: "",
  phone: "",
  address: "",
};

type PurchaseFormItem = {
  medicineId: string;
  quantity: string;
  unitCost: string;
};

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(getSuppliers);
  const [purchases, setPurchases] = useState<Purchase[]>(getPurchases);
  const medicines = getMedicines();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [expandedSupplier, setExpandedSupplier] = useState<number | null>(null);
  const [form, setForm] = useState(emptySupplierForm);

  // Purchase dialog
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [purchaseSupplierId, setPurchaseSupplierId] = useState<number | null>(
    null,
  );
  const [purchaseDate, setPurchaseDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [purchaseItems, setPurchaseItems] = useState<PurchaseFormItem[]>([
    { medicineId: "", quantity: "", unitCost: "" },
  ]);

  function refresh() {
    setSuppliers(getSuppliers());
    setPurchases(getPurchases());
  }

  const filtered = useMemo(
    () =>
      suppliers.filter(
        (s) =>
          s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.contactPerson.toLowerCase().includes(search.toLowerCase()),
      ),
    [suppliers, search],
  );

  function openAdd() {
    setEditingSupplier(null);
    setForm(emptySupplierForm);
    setDialogOpen(true);
  }

  function openEdit(s: Supplier) {
    setEditingSupplier(s);
    setForm({
      name: s.name,
      contactPerson: s.contactPerson,
      phone: s.phone,
      address: s.address,
    });
    setDialogOpen(true);
  }

  function handleSave() {
    if (!form.name.trim()) {
      toast.error("Supplier name is required");
      return;
    }
    if (editingSupplier) {
      updateSupplier({ ...editingSupplier, ...form, name: form.name.trim() });
      toast.success("Supplier updated");
    } else {
      addSupplier({ ...form, name: form.name.trim() });
      toast.success("Supplier added");
    }
    setDialogOpen(false);
    refresh();
  }

  function handleDelete(id: number) {
    deleteSupplier(id);
    toast.success("Supplier deleted");
    setDeleteId(null);
    refresh();
  }

  function openPurchaseDialog(supplierId: number) {
    setPurchaseSupplierId(supplierId);
    setPurchaseDate(new Date().toISOString().split("T")[0]);
    setPurchaseItems([{ medicineId: "", quantity: "", unitCost: "" }]);
    setPurchaseDialogOpen(true);
  }

  function handleSavePurchase() {
    if (!purchaseSupplierId) return;
    const supplier = suppliers.find((s) => s.id === purchaseSupplierId);
    if (!supplier) return;

    const validItems: PurchaseItem[] = purchaseItems
      .filter((pi) => pi.medicineId && pi.quantity && pi.unitCost)
      .map((pi) => {
        const med = medicines.find((m) => m.id === Number(pi.medicineId));
        return {
          medicineId: Number(pi.medicineId),
          medicineName: med?.name || "Unknown",
          quantity: Number(pi.quantity),
          unitCost: Number.parseFloat(pi.unitCost),
        };
      });

    if (validItems.length === 0) {
      toast.error("Add at least one valid purchase item");
      return;
    }

    const totalCost = validItems.reduce(
      (sum, i) => sum + i.quantity * i.unitCost,
      0,
    );

    addPurchase({
      supplierId: purchaseSupplierId,
      supplierName: supplier.name,
      date: purchaseDate,
      items: validItems,
      totalCost,
    });

    toast.success("Purchase recorded and stock updated");
    setPurchaseDialogOpen(false);
    refresh();
  }

  function getSupplierPurchases(supplierId: number): Purchase[] {
    return purchases
      .filter((p) => p.supplierId === supplierId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Suppliers</h2>
          <p className="text-sm text-muted-foreground">
            {suppliers.length} registered suppliers
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add Supplier
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search suppliers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 max-w-sm"
        />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-border p-12 text-center text-muted-foreground">
            <Truck className="mx-auto mb-2 h-8 w-8 opacity-30" />
            No suppliers found
          </div>
        ) : (
          filtered.map((supplier) => {
            const supplierPurchases = getSupplierPurchases(supplier.id);
            const isExpanded = expandedSupplier === supplier.id;
            const totalPurchased = supplierPurchases.reduce(
              (s, p) => s + p.totalCost,
              0,
            );

            return (
              <div
                key={supplier.id}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-xs"
              >
                <div className="flex items-start justify-between p-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Truck className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">
                        {supplier.name}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {supplier.contactPerson || "—"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {supplier.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {supplier.address || "—"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {supplierPurchases.length} purchase(s) • Total: $
                        {totalPurchased.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-xs"
                      onClick={() => openPurchaseDialog(supplier.id)}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Record Purchase
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(supplier)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(supplier.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() =>
                        setExpandedSupplier(isExpanded ? null : supplier.id)
                      }
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-border bg-muted/20 p-4">
                    <h4 className="mb-3 text-sm font-semibold text-foreground">
                      Purchase History
                    </h4>
                    {supplierPurchases.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No purchases recorded
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {supplierPurchases.map((p) => (
                          <div
                            key={p.id}
                            className="rounded-lg border border-border bg-background p-3 text-sm"
                          >
                            <div className="mb-2 flex items-center justify-between">
                              <span className="font-medium text-foreground">
                                {format(parseISO(p.date), "MMM d, yyyy")}
                              </span>
                              <span className="font-bold text-primary">
                                ${p.totalCost.toFixed(2)}
                              </span>
                            </div>
                            <div className="space-y-1">
                              {p.items.map((item) => (
                                <div
                                  key={`${item.medicineId}-${item.quantity}`}
                                  className="flex justify-between text-xs text-muted-foreground"
                                >
                                  <span>{item.medicineName}</span>
                                  <span>
                                    {item.quantity} units × $
                                    {item.unitCost.toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Supplier Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" />
              {editingSupplier ? "Edit Supplier" : "Add Supplier"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label>Company Name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="PharmaMed Distributors"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Contact Person</Label>
              <Input
                value={form.contactPerson}
                onChange={(e) =>
                  setForm({ ...form, contactPerson: e.target.value })
                }
                placeholder="John Doe"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0302-123456"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Address</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Industrial Area, Accra"
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {editingSupplier ? "Save Changes" : "Add Supplier"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Purchase Dialog */}
      <Dialog open={purchaseDialogOpen} onOpenChange={setPurchaseDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
              Record Purchase
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Purchase Date</Label>
              <Input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="space-y-2">
              <Label>Items</Label>
              {purchaseItems.map((item, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: stable index for form items
                <div key={index} className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Select
                      value={item.medicineId}
                      onValueChange={(v) => {
                        const updated = [...purchaseItems];
                        const med = medicines.find((m) => m.id === Number(v));
                        updated[index] = {
                          ...updated[index],
                          medicineId: v,
                          unitCost: med ? String(med.costPrice) : "",
                        };
                        setPurchaseItems(updated);
                      }}
                    >
                      <SelectTrigger className="text-sm">
                        <SelectValue placeholder="Select medicine" />
                      </SelectTrigger>
                      <SelectContent>
                        {medicines.map((m) => (
                          <SelectItem key={m.id} value={String(m.id)}>
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-20">
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => {
                        const updated = [...purchaseItems];
                        updated[index] = {
                          ...updated[index],
                          quantity: e.target.value,
                        };
                        setPurchaseItems(updated);
                      }}
                      placeholder="Qty"
                      className="text-sm"
                    />
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitCost}
                      onChange={(e) => {
                        const updated = [...purchaseItems];
                        updated[index] = {
                          ...updated[index],
                          unitCost: e.target.value,
                        };
                        setPurchaseItems(updated);
                      }}
                      placeholder="Cost"
                      className="text-sm"
                    />
                  </div>
                  {purchaseItems.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive flex-shrink-0"
                      onClick={() =>
                        setPurchaseItems(
                          purchaseItems.filter((_, i) => i !== index),
                        )
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs"
                onClick={() =>
                  setPurchaseItems([
                    ...purchaseItems,
                    { medicineId: "", quantity: "", unitCost: "" },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Item
              </Button>
            </div>

            {purchaseItems.some((i) => i.quantity && i.unitCost) && (
              <div className="rounded-lg bg-muted/40 p-3 text-sm">
                <span className="text-muted-foreground">Total Cost: </span>
                <span className="font-bold text-foreground">
                  $
                  {purchaseItems
                    .filter((i) => i.quantity && i.unitCost)
                    .reduce(
                      (s, i) =>
                        s + Number(i.quantity) * Number.parseFloat(i.unitCost),
                      0,
                    )
                    .toFixed(2)}
                </span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPurchaseDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSavePurchase}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Record Purchase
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
              Delete Supplier
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this supplier? Purchase history
              will remain.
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
