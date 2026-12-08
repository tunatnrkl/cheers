"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Uygulama içi gezinmede (meta refresh çalışmadığında) /ogren'e geçer. */
export function YonlendirIstemci() {
  const router = useRouter();
  useEffect(() => router.replace("/ogren"), [router]);
  return null;
}
