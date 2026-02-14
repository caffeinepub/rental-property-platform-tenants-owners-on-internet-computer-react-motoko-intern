import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Time "mo:core/Time";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";


// Correct code with migration.

actor {
  public type PropertyType = {
    #apartment;
    #house;
    #villa;
    #studio;
    #commercial;
  };

  public type RentalRequestStatus = {
    #pending;
    #accepted;
    #rejected;
  };

  public type AppUserRole = {
    #owner;
    #tenant;
  };

  public type Property = {
    id : Text;
    owner : Principal;
    title : Text;
    description : Text;
    price : Nat;
    city : Text;
    pincode : Text;
    propertyType : PropertyType;
    images : [Text];
  };

  module Property {
    public func compare(property1 : Property, property2 : Property) : Order.Order {
      Text.compare(property1.title, property2.title);
    };
  };

  public type UserProfile = {
    name : Text;
    email : ?Text;
    phone : ?Text;
    role : AppUserRole;
  };

  module UserProfile {
    public func compare(user1 : UserProfile, user2 : UserProfile) : Order.Order {
      Text.compare(user1.name, user2.name);
    };
  };

  public type RentalRequest = {
    id : Text;
    propertyId : Text;
    tenant : Principal;
    status : RentalRequestStatus;
    createdAt : Time.Time;
  };

  module RentalRequest {
    public func compare(request1 : RentalRequest, request2 : RentalRequest) : Order.Order {
      Text.compare(request1.id, request2.id);
    };
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<Principal, UserProfile>();
  let properties = Map.empty<Text, Property>();
  let rentalRequests = Map.empty<Text, RentalRequest>();
  let savedProperties = Map.empty<Principal, [Text]>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view profiles");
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
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Property Management
  public shared ({ caller }) func createProperty(property : Property) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can create properties");
    };

    // Verify caller is the property owner
    if (caller != property.owner) {
      Runtime.trap("Unauthorized: Cannot create property for another user");
    };

    // Verify caller has owner role in their profile
    switch (userProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized: User profile not found");
      };
      case (?profile) {
        switch (profile.role) {
          case (#owner) {
            properties.add(property.id, property);
          };
          case (#tenant) {
            Runtime.trap("Unauthorized: Only owners can create properties");
          };
        };
      };
    };
  };

  public shared ({ caller }) func updateProperty(property : Property) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can update properties");
    };

    // Verify property exists and caller is the owner
    switch (properties.get(property.id)) {
      case (null) {
        Runtime.trap("Property not found");
      };
      case (?existingProperty) {
        if (caller != existingProperty.owner) {
          Runtime.trap("Unauthorized: Only the property owner can update this property");
        };
        if (caller != property.owner) {
          Runtime.trap("Unauthorized: Cannot change property owner");
        };
        properties.add(property.id, property);
      };
    };
  };

  public shared ({ caller }) func deleteProperty(id : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can delete properties");
    };

    // Verify property exists and caller is the owner
    switch (properties.get(id)) {
      case (null) {
        Runtime.trap("Property not found");
      };
      case (?property) {
        if (caller != property.owner) {
          Runtime.trap("Unauthorized: Only the property owner can delete this property");
        };
        properties.remove(id);
      };
    };
  };

  public query func getProperty(id : Text) : async ?Property {
    properties.get(id);
  };

  func compareByTitle(a : Property, b : Property) : Order.Order {
    Text.compare(a.title, b.title);
  };

  public query func getAllProperties() : async [Property] {
    properties.values().toArray().sort(compareByTitle);
  };

  public query func getPropertiesByCity(city : Text) : async [Property] {
    properties.values().filter(
      func(property) { Text.equal(property.city, city) }
    ).toArray();
  };

  public query func getPropertiesByPincode(pincode : Text) : async [Property] {
    properties.values().filter(
      func(property) { Text.equal(property.pincode, pincode) }
    ).toArray();
  };

  public query func getPropertiesByPriceRange(minPrice : Nat, maxPrice : Nat) : async [Property] {
    properties.values().filter(
      func(property) { property.price >= minPrice and property.price <= maxPrice }
    ).toArray();
  };

  public query func getPropertiesByType(propertyType : PropertyType) : async [Property] {
    properties.values().filter(
      func(property) { property.propertyType == propertyType }
    ).toArray();
  };

  public query ({ caller }) func getOwnerProperties() : async [Property] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view their properties");
    };

    properties.values().filter(
      func(property) { property.owner == caller }
    ).toArray();
  };

  // Rental Request Management
  public shared ({ caller }) func createRentalRequest(request : RentalRequest) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can create rental requests");
    };

    // Verify caller is the tenant in the request
    if (caller != request.tenant) {
      Runtime.trap("Unauthorized: Cannot create rental request for another user");
    };

    // Verify caller has tenant role in their profile
    switch (userProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized: User profile not found");
      };
      case (?profile) {
        switch (profile.role) {
          case (#tenant) {
            // Verify property exists
            switch (properties.get(request.propertyId)) {
              case (null) {
                Runtime.trap("Property not found");
              };
              case (?_) {
                rentalRequests.add(request.id, request);
              };
            };
          };
          case (#owner) {
            Runtime.trap("Unauthorized: Only tenants can create rental requests");
          };
        };
      };
    };
  };

  public shared ({ caller }) func updateRentalRequestStatus(requestId : Text, status : RentalRequestStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can update rental requests");
    };

    // Verify request exists
    switch (rentalRequests.get(requestId)) {
      case (null) {
        Runtime.trap("Rental request not found");
      };
      case (?request) {
        // Verify property exists and caller is the owner
        switch (properties.get(request.propertyId)) {
          case (null) {
            Runtime.trap("Property not found");
          };
          case (?property) {
            if (caller != property.owner) {
              Runtime.trap("Unauthorized: Only the property owner can update rental request status");
            };
            let updatedRequest = {
              id = request.id;
              propertyId = request.propertyId;
              tenant = request.tenant;
              status = status;
              createdAt = request.createdAt;
            };
            rentalRequests.add(requestId, updatedRequest);
          };
        };
      };
    };
  };

  public query ({ caller }) func getRentalRequestsByProperty(propertyId : Text) : async [RentalRequest] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view rental requests");
    };

    // Verify property exists and caller is the owner
    switch (properties.get(propertyId)) {
      case (null) {
        Runtime.trap("Property not found");
      };
      case (?property) {
        if (caller != property.owner) {
          Runtime.trap("Unauthorized: Only the property owner can view rental requests");
        };
        rentalRequests.values().filter(
          func(request) { request.propertyId == propertyId }
        ).toArray();
      };
    };
  };

  public query ({ caller }) func getTenantRentalRequests() : async [RentalRequest] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view their rental requests");
    };

    rentalRequests.values().filter(
      func(request) { request.tenant == caller }
    ).toArray();
  };

  // Saved Properties (Wishlist)
  public shared ({ caller }) func saveProperty(propertyId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can save properties");
    };

    // Verify caller has tenant role
    switch (userProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized: User profile not found");
      };
      case (?profile) {
        switch (profile.role) {
          case (#tenant) {
            // Verify property exists
            switch (properties.get(propertyId)) {
              case (null) {
                Runtime.trap("Property not found");
              };
              case (?_) {
                let current = switch (savedProperties.get(caller)) {
                  case (?ids) { ids };
                  case (null) { [] };
                };

                // Look for existing entry
                let alreadySaved = current.find(func(id) { id == propertyId });
                switch (alreadySaved) {
                  case (?_) {
                    Runtime.trap("Property already saved");
                  };
                  case (null) {
                    let updated = current.concat([propertyId]);
                    savedProperties.add(caller, updated);
                  };
                };
              };
            };
          };
          case (#owner) {
            Runtime.trap("Unauthorized: Only tenants can save properties");
          };
        };
      };
    };
  };

  public shared ({ caller }) func unsaveProperty(propertyId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can unsave properties");
    };

    switch (savedProperties.get(caller)) {
      case (null) {
        Runtime.trap("Property not saved");
      };
      case (?ids) {
        let updated = ids.filter(func(id) { id != propertyId });
        if (updated.size() == ids.size()) {
          Runtime.trap("Property not saved");
        };
        savedProperties.add(caller, updated);
      };
    };
  };

  public query ({ caller }) func getSavedProperties() : async [Property] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view saved properties");
    };

    switch (savedProperties.get(caller)) {
      case (null) { [] };
      case (?propertyIds) {
        propertyIds.values().map(
          func(id) {
            properties.get(id);
          }
        ).filter(func(property) { property != null }).map(func(property) { switch (property) { case (?p) { p } } }).toArray();
      };
    };
  };

  public query ({ caller }) func isPropertySaved(propertyId : Text) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      return false;
    };

    switch (savedProperties.get(caller)) {
      case (null) { false };
      case (?ids) {
        switch (ids.find<Text>(func(id) { id == propertyId })) {
          case (?_) { true };
          case (null) { false };
        };
      };
    };
  };

  // Dashboard Statistics
  public query ({ caller }) func getOwnerStats() : async { totalProperties : Nat; totalRequests : Nat } {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view stats");
    };

    let ownerProperties = properties.values().filter(
      func(property) { property.owner == caller }
    ).toArray();

    let propertyIds = ownerProperties.map(func(p) { p.id });

    let totalRequests = rentalRequests.values().filter(
      func(request) {
        switch (propertyIds.find<Text>(func(id) { id == request.propertyId })) {
          case (?_) { true };
          case (null) { false };
        };
      }
    ).toArray().size();

    {
      totalProperties = ownerProperties.size();
      totalRequests = totalRequests;
    };
  };

  public query ({ caller }) func getTenantStats() : async { savedPropertiesCount : Nat; requestsCount : Nat } {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view stats");
    };

    let savedCount = switch (savedProperties.get(caller)) {
      case (null) { 0 };
      case (?ids) { ids.size() };
    };

    let requestsCount = rentalRequests.values().filter(
      func(request) { request.tenant == caller }
    ).toArray().size();

    {
      savedPropertiesCount = savedCount;
      requestsCount = requestsCount;
    };
  };
};
