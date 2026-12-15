"use client";

import { getAuthHeaders } from "@/common/token";
import { useStore } from "@/context/StoreContext";
import toast from "react-hot-toast";

const baseUrl = (
  process.env.NEXT_PUBLIC_BACKEND_URL
).replace(/\/$/, "");

const getCurrency = () => {
  if (typeof window === "undefined") return "HKD";

  const region = localStorage.getItem("praya_region") || "HK";

  const currencyMap = {
    HK: "HKD",
    AU: "AUD",
    NZ: "NZD",
  };

  return currencyMap[region] || "HKD";
};

export const apiRequest = async (url, options = {}) => {
  const headers = getAuthHeaders();

  let res;
  try {
    res = await fetch(`${baseUrl}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-currency": getCurrency(),
        ...headers,
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error("Network error: unable to connect to server");
  }

  const data = await res.json().catch(() => ({}));

  if (res.status === 401) {
    const { store } = await import("@/redux/store");
    const { openModal, logoutUser } = await import("@/redux/authSlice");
    toast.error(data?.message);
    store.dispatch(openModal());
    store.dispatch(logoutUser());
    throw new Error("Unauthorized");
  }

  if (!res.ok || !data.success) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};
