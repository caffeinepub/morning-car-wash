import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Principal } from "@icp-sdk/core/principal";
import {
  Car,
  ClipboardList,
  CreditCard,
  Droplets,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  Users,
  Wrench,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  type Car as CarType,
  type Payment,
  PaymentStatus,
  type ServiceAssignment,
  ServiceStatus,
  SubscriptionPlan,
  useAddPaymentRecord,
  useAllCars,
  useAllPayments,
  useAssignWorkerToCar,
  useCallerProfile,
  useCreateBulkAssignments,
  usePromoteToWorker,
  useServiceAssignments,
  useUpdatePaymentStatus,
} from "../hooks/useQueries";

const PLAN_LABELS: Record<string, string> = {
  basic: "Basic",
  standard: "Standard",
  premium: "Premium",
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

function truncatePrincipal(p: Principal | string): string {
  const s = p.toString();
  return s.length > 20 ? `${s.slice(0, 10)}…${s.slice(-6)}` : s;
}

function OverviewTab({
  cars,
  payments,
  assignments,
}: { cars: CarType[]; payments: Payment[]; assignments: ServiceAssignment[] }) {
  const totalCars = cars.length;
  const activeCars = cars.filter((c) => c.isActive).length;
  const paidPayments = payments.filter(
    (p) => p.status === PaymentStatus.paid,
  ).length;
  const cleanedToday = assignments.filter(
    (a) => a.status === ServiceStatus.cleaned,
  ).length;
  const totalToday = assignments.length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        {
          label: "Total Cars",
          value: totalCars,
          icon: <Car className="w-5 h-5" />,
          color: "text-primary",
        },
        {
          label: "Active Cars",
          value: activeCars,
          icon: <Droplets className="w-5 h-5" />,
          color: "text-success",
        },
        {
          label: "Paid This Month",
          value: paidPayments,
          icon: <CreditCard className="w-5 h-5" />,
          color: "text-accent-foreground",
        },
        {
          label: "Cleaned Today",
          value: `${cleanedToday}/${totalToday}`,
          icon: <ClipboardList className="w-5 h-5" />,
          color: "text-primary",
        },
      ].map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.07 }}
        >
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <span className={stat.color}>{stat.icon}</span>
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`font-display text-3xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

function CarsTab({ cars, isLoading }: { cars: CarType[]; isLoading: boolean }) {
  if (isLoading)
    return (
      <Skeleton
        className="h-40 rounded-xl"
        data-ocid="admin.cars.loading_state"
      />
    );
  return (
    <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Car Number</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Parking</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cars.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="text-center text-muted-foreground py-8"
                data-ocid="admin.cars.empty_state"
              >
                No cars registered yet.
              </TableCell>
            </TableRow>
          ) : (
            cars.map((car, idx) => (
              <TableRow
                key={car.id.toString()}
                data-ocid={`admin.cars.item.${idx + 1}`}
              >
                <TableCell className="font-semibold">{car.carNumber}</TableCell>
                <TableCell>{car.carType}</TableCell>
                <TableCell>{car.parkingLocation}</TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {PLAN_LABELS[car.subscriptionPlan] || car.subscriptionPlan}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span
                    className={`text-xs font-medium ${car.isActive ? "text-success" : "text-muted-foreground"}`}
                  >
                    {car.isActive ? "Active" : "Inactive"}
                  </span>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function WorkersTab() {
  const [principal, setPrincipal] = useState("");
  const [promoteOpen, setPromoteOpen] = useState(false);
  const { mutate: promote, isPending } = usePromoteToWorker();

  const handlePromote = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const p = Principal.fromText(principal);
      promote(p, {
        onSuccess: () => {
          toast.success("User promoted to worker!");
          setPrincipal("");
          setPromoteOpen(false);
        },
        onError: () => toast.error("Failed to promote user."),
      });
    } catch {
      toast.error("Invalid principal ID.");
    }
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Dialog open={promoteOpen} onOpenChange={setPromoteOpen}>
          <DialogTrigger asChild>
            <Button data-ocid="worker.promote_button" className="gap-2">
              <Plus className="w-4 h-4" />
              Promote to Worker
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">
                Promote User to Worker
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handlePromote} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>User Principal ID</Label>
                <Input
                  value={principal}
                  onChange={(e) => setPrincipal(e.target.value)}
                  placeholder="aaaaa-bbbbb-ccccc-ddddd-eee"
                  required
                />
              </div>
              <DialogFooter>
                <Button
                  data-ocid="worker.promote_submit_button"
                  type="submit"
                  disabled={isPending}
                  className="w-full"
                >
                  {isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {isPending ? "Promoting…" : "Promote"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="bg-card rounded-2xl border border-border shadow-card p-6 text-center text-muted-foreground">
        <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
        <p>
          Workers are users promoted via principal ID. Use the button above to
          grant worker access.
        </p>
      </div>
    </div>
  );
}

function AssignmentsTab({
  cars,
  isLoading,
}: { cars: CarType[]; isLoading: boolean }) {
  const [filterDate, setFilterDate] = useState(formatDate(new Date()));
  const [bulkOpen, setBulkOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [carId, setCarId] = useState("");
  const [workerId, setWorkerId] = useState("");
  const [assignDate, setAssignDate] = useState(formatDate(new Date()));

  const { data: assignments, isLoading: assignmentsLoading } =
    useServiceAssignments(filterDate, null);
  const { mutate: createBulk, isPending: creating } =
    useCreateBulkAssignments();
  const { mutate: assignWorker, isPending: assigning } = useAssignWorkerToCar();

  const handleBulk = () => {
    createBulk(filterDate, {
      onSuccess: () => {
        toast.success("Bulk assignments created!");
        setBulkOpen(false);
      },
      onError: () => toast.error("Failed to create bulk assignments."),
    });
  };

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const worker = Principal.fromText(workerId);
      assignWorker(
        { carId: BigInt(carId), workerId: worker, date: assignDate },
        {
          onSuccess: () => {
            toast.success("Worker assigned!");
            setAssignOpen(false);
            setCarId("");
            setWorkerId("");
          },
          onError: () => toast.error("Failed to assign worker."),
        },
      );
    } catch {
      toast.error("Invalid car ID or principal.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
          <DialogTrigger asChild>
            <Button
              data-ocid="assignment.create_bulk_button"
              variant="outline"
              className="gap-2"
            >
              <ClipboardList className="w-4 h-4" />
              Create Bulk Assignments
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-display text-xl">
                Create Bulk Assignments
              </DialogTitle>
            </DialogHeader>
            <p className="text-muted-foreground">
              This will auto-assign all active cars for{" "}
              <strong>{filterDate}</strong>.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setBulkOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleBulk} disabled={creating}>
                {creating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Confirm
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
          <DialogTrigger asChild>
            <Button data-ocid="assignment.assign_button" className="gap-2">
              <Plus className="w-4 h-4" />
              Assign Worker to Car
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">
                Assign Worker to Car
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAssign} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Car</Label>
                <Select value={carId} onValueChange={setCarId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select car" />
                  </SelectTrigger>
                  <SelectContent>
                    {cars.map((c) => (
                      <SelectItem key={c.id.toString()} value={c.id.toString()}>
                        {c.carNumber} — {c.carType}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Worker Principal</Label>
                <Input
                  value={workerId}
                  onChange={(e) => setWorkerId(e.target.value)}
                  placeholder="aaaaa-bbbbb-ccccc-ddddd-eee"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Date</Label>
                <input
                  type="date"
                  value={assignDate}
                  onChange={(e) => setAssignDate(e.target.value)}
                  className="border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <DialogFooter>
                <Button
                  type="submit"
                  disabled={assigning || !carId}
                  className="w-full"
                >
                  {assigning ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Assign
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {assignmentsLoading || isLoading ? (
        <Skeleton
          className="h-40 rounded-xl"
          data-ocid="assignments.loading_state"
        />
      ) : (
        <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Car</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!assignments || assignments.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="text-center text-muted-foreground py-8"
                    data-ocid="assignments.empty_state"
                  >
                    No assignments for this date.
                  </TableCell>
                </TableRow>
              ) : (
                assignments.map((a, idx) => {
                  const car = cars.find((c) => c.id === a.carId);
                  return (
                    <TableRow
                      key={a.id.toString()}
                      data-ocid={`assignments.item.${idx + 1}`}
                    >
                      <TableCell className="font-semibold">
                        {car?.carNumber ?? `Car #${a.carId}`}
                      </TableCell>
                      <TableCell>{a.assignedDate}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            a.status === ServiceStatus.cleaned
                              ? "bg-success/20 text-success border-0"
                              : "bg-warning/20 text-warning-foreground border-0"
                          }
                        >
                          {a.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function PaymentsTab({
  payments,
  isLoading,
}: { payments: Payment[]; isLoading: boolean }) {
  const [addOpen, setAddOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [plan, setPlan] = useState<SubscriptionPlan>(SubscriptionPlan.basic);
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [year, setYear] = useState(String(new Date().getFullYear()));

  const { mutate: addPayment, isPending: adding } = useAddPaymentRecord();
  const { mutate: updateStatus } = useUpdatePaymentStatus();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cId = Principal.fromText(customerId);
      addPayment(
        {
          customerId: cId,
          subscriptionPlan: plan,
          amount: BigInt(amount),
          month: BigInt(month),
          year: BigInt(year),
        },
        {
          onSuccess: () => {
            toast.success("Payment record added!");
            setAddOpen(false);
            setCustomerId("");
            setAmount("");
          },
          onError: () => toast.error("Failed to add payment record."),
        },
      );
    } catch {
      toast.error("Invalid principal ID or amount.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button data-ocid="payment.add_button" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Payment Record
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">
                Add Payment Record
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Customer Principal</Label>
                <Input
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  placeholder="aaaaa-bbbbb-…"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Plan</Label>
                <Select
                  value={plan}
                  onValueChange={(v) => setPlan(v as SubscriptionPlan)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SubscriptionPlan.basic}>
                      Basic — $15
                    </SelectItem>
                    <SelectItem value={SubscriptionPlan.standard}>
                      Standard — $25
                    </SelectItem>
                    <SelectItem value={SubscriptionPlan.premium}>
                      Premium — $40
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-2">
                  <Label>Amount</Label>
                  <Input
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="15"
                    type="number"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Month</Label>
                  <Input
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    placeholder="1-12"
                    type="number"
                    min="1"
                    max="12"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Year</Label>
                  <Input
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2026"
                    type="number"
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  data-ocid="payment.submit_button"
                  type="submit"
                  disabled={adding}
                  className="w-full"
                >
                  {adding ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {adding ? "Adding…" : "Add Record"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <Skeleton
          className="h-40 rounded-xl"
          data-ocid="payments.loading_state"
        />
      ) : (
        <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground py-8"
                    data-ocid="payments.empty_state"
                  >
                    No payment records yet.
                  </TableCell>
                </TableRow>
              ) : (
                payments.map((p, idx) => (
                  <TableRow
                    key={p.id.toString()}
                    data-ocid={`payments.item.${idx + 1}`}
                  >
                    <TableCell className="font-mono text-xs">
                      {truncatePrincipal(p.customerId)}
                    </TableCell>
                    <TableCell>
                      {MONTHS[Number(p.month) - 1]} {p.year.toString()}
                    </TableCell>
                    <TableCell>
                      {PLAN_LABELS[p.subscriptionPlan] || p.subscriptionPlan}
                    </TableCell>
                    <TableCell>${p.amount.toString()}</TableCell>
                    <TableCell>
                      <Select
                        value={p.status}
                        onValueChange={(v) =>
                          updateStatus(
                            { paymentId: p.id, status: v as PaymentStatus },
                            {
                              onSuccess: () => toast.success("Status updated"),
                              onError: () =>
                                toast.error("Failed to update status"),
                            },
                          )
                        }
                      >
                        <SelectTrigger
                          data-ocid={`payment.status_select.${idx + 1}`}
                          className="h-8 w-28 text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={PaymentStatus.paid}>
                            Paid
                          </SelectItem>
                          <SelectItem value={PaymentStatus.pending}>
                            Pending
                          </SelectItem>
                          <SelectItem value={PaymentStatus.overdue}>
                            Overdue
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const { clear } = useInternetIdentity();
  const { data: profile } = useCallerProfile();
  const { data: cars = [], isLoading: carsLoading } = useAllCars();
  const { data: payments = [], isLoading: paymentsLoading } = useAllPayments();
  const today = formatDate(new Date());
  const { data: todayAssignments = [] } = useServiceAssignments(today, null);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card shadow-xs">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-display font-bold text-lg leading-none">
                MorningWash
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Admin — {profile?.name || "Administrator"}
              </p>
            </div>
          </div>
          <Button
            data-ocid="auth.logout_button"
            variant="ghost"
            size="sm"
            onClick={clear}
            className="gap-2 text-muted-foreground"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="overview">
          <TabsList className="mb-6 flex-wrap h-auto gap-1 bg-secondary p-1 rounded-xl">
            <TabsTrigger
              data-ocid="nav.overview.tab"
              value="overview"
              className="gap-2"
            >
              <LayoutDashboard className="w-4 h-4" /> Overview
            </TabsTrigger>
            <TabsTrigger
              data-ocid="nav.customers.tab"
              value="customers"
              className="gap-2"
            >
              <Users className="w-4 h-4" /> Customers
            </TabsTrigger>
            <TabsTrigger
              data-ocid="nav.workers.tab"
              value="workers"
              className="gap-2"
            >
              <Wrench className="w-4 h-4" /> Workers
            </TabsTrigger>
            <TabsTrigger
              data-ocid="nav.cars.tab"
              value="cars"
              className="gap-2"
            >
              <Car className="w-4 h-4" /> Cars
            </TabsTrigger>
            <TabsTrigger
              data-ocid="nav.assignments.tab"
              value="assignments"
              className="gap-2"
            >
              <ClipboardList className="w-4 h-4" /> Assignments
            </TabsTrigger>
            <TabsTrigger
              data-ocid="nav.payments.tab"
              value="payments"
              className="gap-2"
            >
              <CreditCard className="w-4 h-4" /> Payments
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <OverviewTab
                cars={cars}
                payments={payments}
                assignments={todayAssignments}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="customers">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="bg-card rounded-2xl border border-border shadow-card p-6 text-center text-muted-foreground">
                <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p>
                  Customer management — see car registrations in the Cars tab.
                </p>
                <p className="text-sm mt-1">
                  All registered users with the "user" role are customers.
                </p>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="workers">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <WorkersTab />
            </motion.div>
          </TabsContent>

          <TabsContent value="cars">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <CarsTab cars={cars} isLoading={carsLoading} />
            </motion.div>
          </TabsContent>

          <TabsContent value="assignments">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <AssignmentsTab cars={cars} isLoading={carsLoading} />
            </motion.div>
          </TabsContent>

          <TabsContent value="payments">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <PaymentsTab payments={payments} isLoading={paymentsLoading} />
            </motion.div>
          </TabsContent>
        </Tabs>
      </main>

      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground mt-8">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
