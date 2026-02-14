import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Property {
    id: string;
    title: string;
    propertyType: PropertyType;
    owner: Principal;
    city: string;
    description: string;
    pincode: string;
    price: bigint;
    images: Array<string>;
}
export type Time = bigint;
export interface RentalRequest {
    id: string;
    status: RentalRequestStatus;
    createdAt: Time;
    propertyId: string;
    tenant: Principal;
}
export interface UserProfile {
    name: string;
    role: AppUserRole;
    email?: string;
    phone?: string;
}
export enum AppUserRole {
    owner = "owner",
    tenant = "tenant"
}
export enum PropertyType {
    studio = "studio",
    commercial = "commercial",
    house = "house",
    villa = "villa",
    apartment = "apartment"
}
export enum RentalRequestStatus {
    pending = "pending",
    rejected = "rejected",
    accepted = "accepted"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProperty(property: Property): Promise<void>;
    createRentalRequest(request: RentalRequest): Promise<void>;
    deleteProperty(id: string): Promise<void>;
    getAllProperties(): Promise<Array<Property>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getOwnerProperties(): Promise<Array<Property>>;
    getOwnerStats(): Promise<{
        totalProperties: bigint;
        totalRequests: bigint;
    }>;
    getPropertiesByCity(city: string): Promise<Array<Property>>;
    getPropertiesByPincode(pincode: string): Promise<Array<Property>>;
    getPropertiesByPriceRange(minPrice: bigint, maxPrice: bigint): Promise<Array<Property>>;
    getPropertiesByType(propertyType: PropertyType): Promise<Array<Property>>;
    getProperty(id: string): Promise<Property | null>;
    getRentalRequestsByProperty(propertyId: string): Promise<Array<RentalRequest>>;
    getSavedProperties(): Promise<Array<Property>>;
    getTenantRentalRequests(): Promise<Array<RentalRequest>>;
    getTenantStats(): Promise<{
        requestsCount: bigint;
        savedPropertiesCount: bigint;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isPropertySaved(propertyId: string): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveProperty(propertyId: string): Promise<void>;
    unsaveProperty(propertyId: string): Promise<void>;
    updateProperty(property: Property): Promise<void>;
    updateRentalRequestStatus(requestId: string, status: RentalRequestStatus): Promise<void>;
}
