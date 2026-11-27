"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function BotonSalir() {
  const router = useRouter();

  async function salir() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={salir}
      className="rounded-full bg-white px-4 py-1.5 text-gray-500 shadow-sm ring-1 ring-green-100 hover:bg-green-50"
    >
      Salir
    </button>
  );
}