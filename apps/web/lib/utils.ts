import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRent(amount: number) {
  return `\u20B9${amount.toLocaleString("en-IN")}`;
}
