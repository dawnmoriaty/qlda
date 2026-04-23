export type UserRole = "ADMIN" | "CUSTOMER";
export type UserStatus = "ACTIVE" | "INACTIVE" | "DELETED";

export interface Address {
  userId: string;
  phone: string;
  description: string;
  city: string;
  country: string;
  isDefault: boolean;
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  address?: Address;
  createdAt: string;
  updatedAt: string;
}
