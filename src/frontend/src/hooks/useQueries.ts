import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  PaymentStatus,
  ServiceStatus,
  SubscriptionPlan,
  UserRole,
} from "../backend.d";
import type {
  Car,
  Payment,
  ServiceAssignment,
  UserProfile,
} from "../backend.d";
import { useActor } from "./useActor";

export { PaymentStatus, ServiceStatus, SubscriptionPlan, UserRole };
export type { Car, Payment, ServiceAssignment, UserProfile };

export function useCallerRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["callerRole"],
    queryFn: async () => {
      if (!actor) return UserRole.guest;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCallerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyCars() {
  const { actor, isFetching } = useActor();
  return useQuery<Car[]>({
    queryKey: ["myCars"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyCars();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyPayments() {
  const { actor, isFetching } = useActor();
  return useQuery<Payment[]>({
    queryKey: ["myPayments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyPayments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAssignedCarsForToday(date: string) {
  const { actor, isFetching } = useActor();
  return useQuery<ServiceAssignment[]>({
    queryKey: ["assignedCars", date],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAssignedCarsForToday(date);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllCars() {
  const { actor, isFetching } = useActor();
  return useQuery<Car[]>({
    queryKey: ["allCars"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCarsByAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllPayments() {
  const { actor, isFetching } = useActor();
  return useQuery<Payment[]>({
    queryKey: ["allPayments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPaymentsByAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useServiceAssignments(
  date: string | null,
  workerId: Principal | null,
) {
  const { actor, isFetching } = useActor();
  return useQuery<ServiceAssignment[]>({
    queryKey: ["serviceAssignments", date, workerId?.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getServiceAssignments(date, workerId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserProfile(user: Principal | null) {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile", user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return null;
      return actor.getUserProfile(user);
    },
    enabled: !!actor && !isFetching && !!user,
  });
}

// Mutations
export function useRegisterCar() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      carNumber: string;
      carType: string;
      parkingLocation: string;
      subscriptionPlan: SubscriptionPlan;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerCar(
        data.carNumber,
        data.carType,
        data.parkingLocation,
        data.subscriptionPlan,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myCars"] }),
  });
}

export function useUpdateCar() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      carId: bigint;
      carNumber: string;
      carType: string;
      parkingLocation: string;
      isActive: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateCar(
        data.carId,
        data.carNumber,
        data.carType,
        data.parkingLocation,
        data.isActive,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myCars"] }),
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["callerProfile"] });
      qc.invalidateQueries({ queryKey: ["callerRole"] });
    },
  });
}

export function useMarkCarCleaned() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (assignmentId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.markCarCleaned(assignmentId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assignedCars"] }),
  });
}

export function useAssignWorkerToCar() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      carId: bigint;
      workerId: Principal;
      date: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.assignWorkerToCar(data.carId, data.workerId, data.date);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["serviceAssignments"] }),
  });
}

export function useCreateBulkAssignments() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (date: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.createBulkAssignments(date);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["serviceAssignments"] }),
  });
}

export function usePromoteToWorker() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error("Not connected");
      return actor.promoteToWorker(user);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allCars"] }),
  });
}

export function useUpdatePaymentStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { paymentId: bigint; status: PaymentStatus }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updatePaymentStatus(data.paymentId, data.status);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allPayments"] }),
  });
}

export function useAddPaymentRecord() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      customerId: Principal;
      subscriptionPlan: SubscriptionPlan;
      amount: bigint;
      month: bigint;
      year: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addPaymentRecord(
        data.customerId,
        data.subscriptionPlan,
        data.amount,
        data.month,
        data.year,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allPayments"] }),
  });
}

export function useAssignCallerUserRole() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { user: Principal; role: UserRole }) => {
      if (!actor) throw new Error("Not connected");
      return actor.assignCallerUserRole(data.user, data.role);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["callerRole"] });
    },
  });
}
