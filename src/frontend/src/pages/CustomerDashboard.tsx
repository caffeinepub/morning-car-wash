import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  Car,
  CreditCard,
  Droplets,
  Loader2,
  LogOut,
  Pencil,
  Plus,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  type Car as CarType,
  PaymentStatus,
  SubscriptionPlan,
  useCallerProfile,
  useMyCars,
  useMyPayments,
  useRegisterCar,
  useUpdateCar,
} from "../hooks/useQueries";

const PLAN_LABELS: Record<
  SubscriptionPlan,
  { label: string; price: string; color: string }
> = {
  [SubscriptionPlan.basic]: {
    label: "Basic",
    price: "$15/mo",
    color: "bg-muted text-muted-foreground",
  },
  [SubscriptionPlan.standard]: {
    label: "Standard",
    price: "$25/mo",
    color: "bg-primary/10 text-primary",
  },
  [SubscriptionPlan.premium]: {
    label: "Premium",
    price: "$40/mo",
    color: "bg-accent/20 text-accent-foreground",
  },
};

const STATUS_STYLES: Record<PaymentStatus, string> = {
  [PaymentStatus.paid]: "bg-success text-success-foreground",
  [PaymentStatus.pending]: "bg-warning text-warning-foreground",
  [PaymentStatus.overdue]: "bg-destructive text-destructive-foreground",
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

function CarForm({
  initial,
  onSubmit,
  isPending,
}: {
  initial?: CarType;
  onSubmit: (data: {
    carNumber: string;
    carType: string;
    parkingLocation: string;
    subscriptionPlan: SubscriptionPlan;
  }) => void;
  isPending: boolean;
}) {
  const [carNumber, setCarNumber] = useState(initial?.carNumber ?? "");
  const [carType, setCarType] = useState(initial?.carType ?? "");
  const [parkingLocation, setParkingLocation] = useState(
    initial?.parkingLocation ?? "",
  );
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan>(
    initial?.subscriptionPlan ?? SubscriptionPlan.basic,
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ carNumber, carType, parkingLocation, subscriptionPlan });
      }}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <Label>Car Number / Plate</Label>
        <Input
          data-ocid="car.number_input"
          value={carNumber}
          onChange={(e) => setCarNumber(e.target.value)}
          placeholder="e.g. ABC-1234"
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Car Type</Label>
        <Input
          data-ocid="car.type_input"
          value={carType}
          onChange={(e) => setCarType(e.target.value)}
          placeholder="e.g. Sedan, SUV, Hatchback"
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Parking Location</Label>
        <Input
          data-ocid="car.location_input"
          value={parkingLocation}
          onChange={(e) => setParkingLocation(e.target.value)}
          placeholder="e.g. Level B2, Slot 45"
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Subscription Plan</Label>
        <Select
          value={subscriptionPlan}
          onValueChange={(v) => setSubscriptionPlan(v as SubscriptionPlan)}
        >
          <SelectTrigger data-ocid="car.plan_select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={SubscriptionPlan.basic}>
              Basic — $15/mo
            </SelectItem>
            <SelectItem value={SubscriptionPlan.standard}>
              Standard — $25/mo
            </SelectItem>
            <SelectItem value={SubscriptionPlan.premium}>
              Premium — $40/mo
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DialogFooter>
        <Button
          data-ocid="car.submit_button"
          type="submit"
          disabled={isPending}
          className="w-full"
        >
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isPending ? "Saving…" : initial ? "Save Changes" : "Add Car"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function CustomerDashboard() {
  const { clear } = useInternetIdentity();
  const { data: profile } = useCallerProfile();
  const { data: cars, isLoading: carsLoading } = useMyCars();
  const { data: payments, isLoading: paymentsLoading } = useMyPayments();
  const { mutate: registerCar, isPending: registering } = useRegisterCar();
  const { mutate: updateCar, isPending: updating } = useUpdateCar();
  const [addOpen, setAddOpen] = useState(false);
  const [editCar, setEditCar] = useState<CarType | null>(null);

  const handleAdd = (data: {
    carNumber: string;
    carType: string;
    parkingLocation: string;
    subscriptionPlan: SubscriptionPlan;
  }) => {
    registerCar(data, {
      onSuccess: () => {
        toast.success("Car added!");
        setAddOpen(false);
      },
      onError: () => toast.error("Failed to add car."),
    });
  };

  const handleEdit = (data: {
    carNumber: string;
    carType: string;
    parkingLocation: string;
    subscriptionPlan: SubscriptionPlan;
  }) => {
    if (!editCar) return;
    updateCar(
      { carId: editCar.id, ...data, isActive: editCar.isActive },
      {
        onSuccess: () => {
          toast.success("Car updated!");
          setEditCar(null);
        },
        onError: () => toast.error("Failed to update car."),
      },
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-xs">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-display font-bold text-lg leading-none">
                MorningWash
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Good morning, {profile?.name || "Customer"} ☀️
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

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-10">
        {/* My Cars */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Car className="w-5 h-5 text-primary" />
              <h2 className="font-display text-2xl font-bold">My Cars</h2>
            </div>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button data-ocid="car.add_button" className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Car
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="font-display text-xl">
                    Register New Car
                  </DialogTitle>
                </DialogHeader>
                <CarForm onSubmit={handleAdd} isPending={registering} />
              </DialogContent>
            </Dialog>
          </div>

          {carsLoading ? (
            <div className="space-y-3" data-ocid="cars.loading_state">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
          ) : cars && cars.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {cars.map((car, idx) => (
                <div
                  key={car.id.toString()}
                  data-ocid={`cars.item.${idx + 1}`}
                  className="bg-card border border-border rounded-2xl p-5 shadow-card"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-display font-bold text-lg">
                        {car.carNumber}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {car.carType}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        className={PLAN_LABELS[car.subscriptionPlan].color}
                      >
                        {PLAN_LABELS[car.subscriptionPlan].label}
                      </Badge>
                      <Button
                        data-ocid={`car.edit_button.${idx + 1}`}
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditCar(car)}
                        className="h-8 w-8"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    📍 {car.parkingLocation}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {PLAN_LABELS[car.subscriptionPlan].price} ·{" "}
                    {car.isActive ? "Active" : "Inactive"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div
              data-ocid="cars.empty_state"
              className="bg-card border border-dashed border-border rounded-2xl p-10 text-center"
            >
              <Car className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">
                No cars registered yet. Add your first car above.
              </p>
            </div>
          )}
        </motion.section>

        {/* Edit Car Dialog */}
        <Dialog open={!!editCar} onOpenChange={(o) => !o && setEditCar(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">
                Edit Car
              </DialogTitle>
            </DialogHeader>
            {editCar && (
              <CarForm
                initial={editCar}
                onSubmit={handleEdit}
                isPending={updating}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* My Payments */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="flex items-center gap-2 mb-5">
            <CreditCard className="w-5 h-5 text-primary" />
            <h2 className="font-display text-2xl font-bold">My Payments</h2>
          </div>

          {paymentsLoading ? (
            <Skeleton
              className="h-40 rounded-xl"
              data-ocid="payments.loading_state"
            />
          ) : payments && payments.length > 0 ? (
            <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((p, idx) => (
                    <TableRow
                      key={p.id.toString()}
                      data-ocid={`payments.item.${idx + 1}`}
                    >
                      <TableCell>
                        {MONTHS[Number(p.month) - 1]} {p.year.toString()}
                      </TableCell>
                      <TableCell>
                        {PLAN_LABELS[p.subscriptionPlan]?.label}
                      </TableCell>
                      <TableCell>${p.amount.toString()}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[p.status]}`}
                        >
                          {p.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div
              data-ocid="payments.empty_state"
              className="bg-card border border-dashed border-border rounded-2xl p-10 text-center"
            >
              <CreditCard className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No payment records yet.</p>
            </div>
          )}
        </motion.section>
      </main>

      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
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
