"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";

export default function BannedUserGuard() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Skip checks for public and system routes
    const publicRoutes = ["/auth", "/splash", "/onboarding", "/banned", "/api"];
    if (publicRoutes.some((route) => pathname === route || pathname.startsWith(route + "/"))) {
      return;
    }

    async function checkUserStatus() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          // Query the user record to check if banned
          const { data, error } = await supabase
            .from("users")
            .select("banned")
            .eq("id", session.user.id)
            .single();

          if (error) {
            console.error("Error checking user status:", error);
            return;
          }

          if (data?.banned === true) {
            console.warn("User is banned. Redirecting to suspended screen.");
            await supabase.auth.signOut();
            router.push("/banned");
          }
        }
      } catch (err) {
        console.error("Auth guard error:", err);
      }
    }

    checkUserStatus();
  }, [pathname, router]);

  return null;
}
