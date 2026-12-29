import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Makes sure the signed-in customer has an account record (with the email from their
 * session, which the browser cannot set), then returns their profile and role.
 */
export const syncAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId, supabase } = context;
    const claimEmail = (context.claims as { email?: unknown }).email;
    const email = typeof claimEmail === "string" ? claimEmail.toLowerCase() : null;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: upsertError } = await supabaseAdmin
      .from("customers")
      .upsert(
        { user_id: userId, last_seen_at: new Date().toISOString(), ...(email ? { email } : {}) },
        { onConflict: "user_id" },
      );
    if (upsertError) {
      console.error("Customer record could not be saved", upsertError);
      throw new Error("We couldn't load your account");
    }

    const [profile, admin] = await Promise.all([
      supabase
        .from("customer_profiles")
        .select("full_name, phone")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
    ]);
    if (profile.error || admin.error) {
      console.error("Account read failed", profile.error ?? admin.error);
      throw new Error("We couldn't load your account");
    }

    return {
      email,
      isAdmin: admin.data === true,
      fullName: profile.data?.full_name ?? "",
      phone: profile.data?.phone ?? "",
    };
  });
