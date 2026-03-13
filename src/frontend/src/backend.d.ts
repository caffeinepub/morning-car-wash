import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Payment {
    id: bigint;
    status: PaymentStatus;
    month: bigint;
    subscriptionPlan: SubscriptionPlan;
    year: bigint;
    customerId: Principal;
    amount: bigint;
}
export interface ServiceAssignment {
    id: bigint;
    status: ServiceStatus;
    workerId: Principal;
    carId: bigint;
    cleanedAt?: bigint;
    assignedDate: string;
}
export interface UserProfile {
    name: string;
    role: string;
}
export interface Car {
    id: bigint;
    ownerId: Principal;
    createdAt: bigint;
    subscriptionPlan: SubscriptionPlan;
    isActive: boolean;
    parkingLocation: string;
    carNumber: string;
    carType: string;
}
export enum PaymentStatus {
    pending = "pending",
    paid = "paid",
    overdue = "overdue"
}
export enum ServiceStatus {
    pending = "pending",
    cleaned = "cleaned"
}
export enum SubscriptionPlan {
    premium = "premium",
    basic = "basic",
    standard = "standard"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addPaymentRecord(customerId: Principal, subscriptionPlan: SubscriptionPlan, amount: bigint, month: bigint, year: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignWorkerToCar(carId: bigint, workerId: Principal, date: string): Promise<void>;
    createBulkAssignments(date: string): Promise<void>;
    getAllCarsByAdmin(): Promise<Array<Car>>;
    getAllPaymentsByAdmin(): Promise<Array<Payment>>;
    getAssignedCarsForToday(date: string): Promise<Array<ServiceAssignment>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyCars(): Promise<Array<Car>>;
    getMyPayments(): Promise<Array<Payment>>;
    getServiceAssignments(date: string | null, workerId: Principal | null): Promise<Array<ServiceAssignment>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markCarCleaned(assignmentId: bigint): Promise<void>;
    promoteToWorker(user: Principal): Promise<void>;
    registerCar(carNumber: string, carType: string, parkingLocation: string, subscriptionPlan: SubscriptionPlan): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCar(carId: bigint, carNumber: string, carType: string, parkingLocation: string, isActive: boolean): Promise<void>;
    updatePaymentStatus(paymentId: bigint, status: PaymentStatus): Promise<void>;
}
