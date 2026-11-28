"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ActualizarSolo({ cadaSeg = 15 }: { cadaSeg?: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, cadaSeg * 1000);
    return () => clearInterval(id);
  }, [router, cadaSeg]);

  return null;
}