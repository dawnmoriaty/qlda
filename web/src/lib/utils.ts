import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function capitalizeFirstLetter(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export const formatPrice = (price: number) => new Intl.NumberFormat("vi-VN").format(price);

export function getOrderCodeFromId(id: string | undefined | null): string {
  if (!id) return "ORD-UNKNOWN";
  const part = id.split("-")[0];
  return `ORD-${(part ?? "XXXXXXX").toUpperCase()}`;
}

export interface Province {
  code: string;
  name: string;
}

export interface District {
  code: string;
  name: string;
  province_code: string;
}

export interface Ward {
  code: string;
  name: string;
  district_code: string;
}

export const getProvinces = async (): Promise<Province[]> => {
  try {
    const res = await fetch("http://provinces.open-api.vn/api/p/");
    if (!res.ok) throw new Error("Failed to fetch provinces");
    return await res.json();
  } catch (error) {
    console.error("Error fetching provinces:", error);
    return [];
  }
};

export const getDistricts = async (provinceCode: string): Promise<District[]> => {
  try {
    const res = await fetch(`http://provinces.open-api.vn/api/p/${provinceCode}?depth=2`);
    if (!res.ok) throw new Error("Failed to fetch districts");
    const province = await res.json();
    return province.districts || [];
  } catch (error) {
    console.error("Error fetching districts:", error);
    return [];
  }
};

export const getWards = async (districtCode: string): Promise<Ward[]> => {
  try {
    const res = await fetch(`http://provinces.open-api.vn/api/d/${districtCode}?depth=2`);
    if (!res.ok) throw new Error("Failed to fetch wards");
    const district = await res.json();
    return district.wards || [];
  } catch (error) {
    console.error("Error fetching wards:", error);
    return [];
  }
};
