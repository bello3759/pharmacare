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
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { format, parseISO } from "date-fns";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CreditCard,
  DollarSign,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  addCustomer,
  addPayment,
  deleteCustomer,
  getCustomers,
  getPayments,
  updateCustomer,
} from "../store/storage";
import type { Customer, Payment } from "../store/types";

const emptyForm = { name: "", phone: "" };

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>(getCustomers);
  const [payments, setPayments] = useState<Payment[]>(getPayments);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [expandedCustomer, setExpandedCustomer] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  // Payment dialog
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentCustomerId, setPaymentCustomerId] = useState<number | null>(
    null,
  );
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    note: "",
    type: "debt",
  });

  function refresh() {
    setCustomers(getCustomers());
    setPayments(getPayments());
  }

  const filtered = useMemo(
    () =>
      customers.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.phone.includes(search),
      ),
    [customers, search],
  );

  function openAdd() {
    setEditingCustomer(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(c: Customer) {
    setEditingCustomer(c);
    setForm({ name: c.name, phone: c.phone });
    setDialogOpen(true);
  }

  function handleSave() {
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Please fill all fields");
      return;
    }
    if (editingCustomer) {
      updateCustomer({
        ...editingCustomer,
        name: form.name.trim(),
        phone: form.phone.trim(),
      });
      toast.success("Customer updated");
    } else {
      addCustomer({
        name: form.name.trim(),
        phone: form.phone.trim(),
        creditBalance: 0,
      });
      toast.success("Customer added");
    }
    setDialogOpen(false);
    refresh();
  }

  function handleDelete(id: number) {
    deleteCustomer(id);
    toast.success("Customer deleted");
    setDeleteId(null);
    refresh();
  }

  function openPaymentDialog(customerId: number, type: "debt" | "payment") {
    setPaymentCustomerId(customerId);
    setPaymentForm({ amount: "", note: "", type });
    setPaymentDialogOpen(true);
  }

  function handleAddPayment() {
    if (!paymentForm.amount || !paymentCustomerId) {
      toast.error("Enter a valid amount");
      return;
    }
    const amount = Number.parseFloat(paymentForm.amount);
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Enter a valid positive amount");
      return;
    }
    addPayment({
      customerId: paymentCustomerId,
      date: new Date().toISOString().split("T")[0],
      amount: paymentForm.type === "debt" ? amount : -amount,
      note:
        paymentForm.note.trim() ||
        (paymentForm.type === "debt" ? "Debt added" : "Payment received"),
    });
    toast.success(
      paymentForm.type === "debt" ? "Debt recorded" : "Payment recorded",
    );
    setPaymentDialogOpen(false);
    refresh();
  }

  function getCustomerPayments(customerId: number): Payment[] {
    return payments
      .filter((p) => p.customerId === customerId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Customers</h2>
          <p className="text-sm text-muted-foreground">
            {customers.length} registered customers
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 max-w-sm"
        />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-border p-12 text-center text-muted-foreground">
            <Users className="mx-auto mb-2 h-8 w-8 opacity-30" />
            No customers found
          </div>
        ) : (
          filtered.map((customer) => {
            const customerPayments = getCustomerPayments(customer.id);
            const isExpanded = expandedCustomer === customer.id;

            return (
              <div
                key={customer.id}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-xs"
              >
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <span className="text-sm font-bold text-primary">
                        {customer.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">
                        {customer.name}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        {customer.phone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {customer.creditBalance > 0 ? (
                      <Badge className="bg-destructive/10 text-destructive border-destructive/20 border font-semibold">
                        Owes ${customer.creditBalance.toFixed(2)}
                      </Badge>
                    ) : (
                      <Badge className="bg-green-50 text-green-700 border border-green-200 font-semibold">
                        Clear
                      </Badge>
                    )}
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(customer)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setDeleteId(customer.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() =>
                          setExpandedCustomer(isExpanded ? null : customer.id)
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
                </div>

                {isExpanded && (
                  <div className="border-t border-border bg-muted/20 p-4">
                    <div className="mb-4 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2 border-destructive/40 text-destructive hover:bg-destructive/10"
                        onClick={() => openPaymentDialog(customer.id, "debt")}
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        Add Debt
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2 border-green-400 text-green-700 hover:bg-green-50"
                        onClick={() =>
                          openPaymentDialog(customer.id, "payment")
                        }
                      >
                        <DollarSign className="h-3.5 w-3.5" />
                        Record Payment
                      </Button>
                    </div>
                    <h4 className="mb-2 text-sm font-semibold text-foreground">
                      Payment History
                    </h4>
                    {customerPayments.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No transactions recorded
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {customerPayments.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-start justify-between rounded-lg border border-border bg-background p-3 text-sm"
                          >
                            <div>
                              <p className="font-medium text-foreground">
                                {p.note}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {format(parseISO(p.date), "MMM d, yyyy")}
                              </p>
                            </div>
                            <span
                              className={`font-bold ${p.amount > 0 ? "text-destructive" : "text-green-600"}`}
                            >
                              {p.amount > 0 ? "+" : ""}
                              {p.amount.toFixed(2)}
                            </span>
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

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              {editingCustomer ? "Edit Customer" : "Add Customer"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label>Full Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. John Mensah"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Phone Number</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="e.g. 0244-123456"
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
              {editingCustomer ? "Save Changes" : "Add Customer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              {paymentForm.type === "debt" ? "Add Debt" : "Record Payment"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label>Amount ($)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={paymentForm.amount}
                onChange={(e) =>
                  setPaymentForm({ ...paymentForm, amount: e.target.value })
                }
                placeholder="0.00"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Note (optional)</Label>
              <Textarea
                value={paymentForm.note}
                onChange={(e) =>
                  setPaymentForm({ ...paymentForm, note: e.target.value })
                }
                placeholder="Add a note..."
                rows={2}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPaymentDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddPayment}
              className={
                paymentForm.type === "debt"
                  ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  : "bg-primary text-primary-foreground hover:bg-primary/90"
              }
            >
              {paymentForm.type === "debt" ? "Add Debt" : "Record Payment"}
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
              Delete Customer
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this customer? All payment history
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
