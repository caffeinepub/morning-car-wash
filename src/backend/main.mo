import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Timer "mo:core/Timer";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Car Service Types
  type SubscriptionPlan = {
    #basic;
    #standard;
    #premium;
  };

  type Car = {
    id : Nat;
    ownerId : Principal;
    carNumber : Text;
    carType : Text;
    parkingLocation : Text;
    subscriptionPlan : SubscriptionPlan;
    isActive : Bool;
    createdAt : Int;
  };

  // Service Assignments
  type ServiceStatus = {
    #pending;
    #cleaned;
  };

  type ServiceAssignment = {
    id : Nat;
    carId : Nat;
    workerId : Principal;
    assignedDate : Text; // YYYY-MM-DD
    status : ServiceStatus;
    cleanedAt : ?Int;
  };

  // Payments
  type PaymentStatus = {
    #paid;
    #pending;
    #overdue;
  };

  type Payment = {
    id : Nat;
    customerId : Principal;
    subscriptionPlan : SubscriptionPlan;
    amount : Nat;
    month : Nat;
    year : Nat;
    status : PaymentStatus;
  };

  // User Profile
  public type UserProfile = {
    name : Text;
    role : Text; // "customer", "worker", or "admin"
  };

  module Car {
    public func compareByNumber(a : Car, b : Car) : Order.Order {
      Text.compare(a.carNumber, b.carNumber);
    };

    public func compareByDate(a : Car, b : Car) : Order.Order {
      Int.compare(a.createdAt, b.createdAt);
    };

    public func compareByType(a : Car, b : Car) : Order.Order {
      Text.compare(a.carType, b.carType);
    };
  };

  module ServiceAssignment {
    public func compareByDate(a : ServiceAssignment, b : ServiceAssignment) : Order.Order {
      Text.compare(a.assignedDate, b.assignedDate);
    };

    public func compareByWorker(a : ServiceAssignment, b : ServiceAssignment) : Order.Order {
      Principal.compare(a.workerId, b.workerId);
    };
  };

  // Persistent Data Storages
  let cars = Map.empty<Nat, Car>();
  let assignments = Map.empty<Nat, ServiceAssignment>();
  let payments = Map.empty<Nat, Payment>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let workers = Map.empty<Principal, Bool>(); // Track which users are workers

  // Next available IDs
  var nextCarId = 1;
  var nextAssignmentId = 1;
  var nextPaymentId = 1;

  // Include authorization logic from shared component
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Helper function to check if a user is a worker
  private func isWorker(user : Principal) : Bool {
    switch (workers.get(user)) {
      case (null) { false };
      case (?isWorker) { isWorker };
    };
  };

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Customer Functions
  public shared ({ caller }) func registerCar(carNumber : Text, carType : Text, parkingLocation : Text, subscriptionPlan : SubscriptionPlan) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can register cars");
    };

    let car : Car = {
      id = nextCarId;
      ownerId = caller;
      carNumber;
      carType;
      parkingLocation;
      subscriptionPlan;
      isActive = true;
      createdAt = Time.now();
    };

    cars.add(nextCarId, car);
    nextCarId += 1;
  };

  public shared ({ caller }) func updateCar(carId : Nat, carNumber : Text, carType : Text, parkingLocation : Text, isActive : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update cars");
    };

    let car = cars.get(carId);
    switch (car) {
      case (null) { Runtime.trap("Car not found") };
      case (?existingCar) {
        if (existingCar.ownerId != caller) {
          Runtime.trap("Unauthorized: You are not the owner of this car");
        };
        let updatedCar : Car = {
          existingCar with
          carNumber;
          carType;
          parkingLocation;
          isActive;
        };
        cars.add(carId, updatedCar);
      };
    };
  };

  public query ({ caller }) func getMyCars() : async [Car] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their cars");
    };

    cars.values().toArray().filter(func(car) { car.ownerId == caller });
  };

  public query ({ caller }) func getMyPayments() : async [Payment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their payments");
    };

    payments.values().toArray().filter(func(payment) { payment.customerId == caller });
  };

  // Worker Functions
  public query ({ caller }) func getAssignedCarsForToday(date : Text) : async [ServiceAssignment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get assignments");
    };

    if (not isWorker(caller)) {
      Runtime.trap("Unauthorized: Only workers can get assignments");
    };

    assignments.values().toArray().filter(func(assignment) { assignment.workerId == caller and assignment.assignedDate == date });
  };

  public shared ({ caller }) func markCarCleaned(assignmentId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark cars as cleaned");
    };

    if (not isWorker(caller)) {
      Runtime.trap("Unauthorized: Only workers can mark cars as cleaned");
    };

    let assignment = assignments.get(assignmentId);
    switch (assignment) {
      case (null) { Runtime.trap("Assignment not found") };
      case (?existingAssignment) {
        if (existingAssignment.workerId != caller) {
          Runtime.trap("Unauthorized: You are not the worker assigned to this task");
        };
        let updatedAssignment : ServiceAssignment = {
          existingAssignment with
          status = #cleaned;
          cleanedAt = ?Time.now();
        };
        assignments.add(assignmentId, updatedAssignment);
      };
    };
  };

  // Admin Functions
  public query ({ caller }) func getAllCarsByAdmin() : async [Car] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can get all cars");
    };
    cars.values().toArray();
  };

  public shared ({ caller }) func assignWorkerToCar(carId : Nat, workerId : Principal, date : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can assign workers");
    };

    // Verify the worker exists and has worker role
    if (not isWorker(workerId)) {
      Runtime.trap("Invalid worker: User must be promoted to worker role first");
    };

    let car = cars.get(carId);
    switch (car) {
      case (null) { Runtime.trap("Car not found") };
      case (?_) {
        let assignment : ServiceAssignment = {
          id = nextAssignmentId;
          carId;
          workerId;
          assignedDate = date;
          status = #pending;
          cleanedAt = null;
        };
        assignments.add(nextAssignmentId, assignment);
        nextAssignmentId += 1;
      };
    };
  };

  public shared ({ caller }) func createBulkAssignments(date : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create assignments");
    };

    for ((_, car) in cars.entries()) {
      if (car.isActive) {
        let assignment : ServiceAssignment = {
          id = nextAssignmentId;
          carId = car.id;
          workerId = Principal.fromText("2vxsx-fae"); // placeholder default "unassigned"
          assignedDate = date;
          status = #pending;
          cleanedAt = null;
        };
        assignments.add(nextAssignmentId, assignment);
        nextAssignmentId += 1;
      };
    };
  };

  public query ({ caller }) func getServiceAssignments(date : ?Text, workerId : ?Principal) : async [ServiceAssignment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can get assignments");
    };

    let allAssignments = assignments.values().toArray();
    let filtered = allAssignments.filter(
      func(assignment) {
        let dateMatch = switch (date) {
          case (null) { true };
          case (?d) { assignment.assignedDate == d };
        };
        let workerMatch = switch (workerId) {
          case (null) { true };
          case (?w) { Principal.equal(assignment.workerId, w) };
        };
        dateMatch and workerMatch;
      }
    );
    filtered;
  };

  public query ({ caller }) func getAllPaymentsByAdmin() : async [Payment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can get all payments");
    };
    payments.values().toArray();
  };

  public shared ({ caller }) func updatePaymentStatus(paymentId : Nat, status : PaymentStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update payment status");
    };

    let payment = payments.get(paymentId);
    switch (payment) {
      case (null) { Runtime.trap("Payment not found") };
      case (?existingPayment) {
        let updatedPayment : Payment = {
          existingPayment with
          status;
        };
        payments.add(paymentId, updatedPayment);
      };
    };
  };

  public shared ({ caller }) func addPaymentRecord(customerId : Principal, subscriptionPlan : SubscriptionPlan, amount : Nat, month : Nat, year : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add payments");
    };

    let payment : Payment = {
      id = nextPaymentId;
      customerId;
      subscriptionPlan;
      amount;
      month;
      year;
      status = #pending;
    };

    payments.add(nextPaymentId, payment);
    nextPaymentId += 1;
  };

  public shared ({ caller }) func promoteToWorker(user : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can promote workers");
    };
    
    // Ensure the user has at least #user role in the access control system
    AccessControl.assignRole(accessControlState, caller, user, #user);
    
    // Mark the user as a worker in our worker registry
    workers.add(user, true);
  };
};
