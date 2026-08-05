import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  try {
    // 1. Get the session/authorization header to verify who is deleting their account
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.replace("Bearer ", "");
    
    // Create client with user's token to verify identity
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false
      }
    });

    const { data: { user }, error: authError } = await userClient.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: "Invalid session or unauthorized" }, { status: 401 });
    }

    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!serviceRoleKey) {
      console.log("\n=======================================================");
      console.log("      SUPABASE SERVICE ROLE KEY MISSING (MOCK MODE)    ");
      console.log("=======================================================");
      console.log(`Would delete user in Supabase Auth:`);
      console.log(`ID: ${user.id}`);
      console.log(`Email: ${user.email}`);
      console.log("=======================================================\n");

      return NextResponse.json({
        success: true,
        mock: true,
        message: "Account deletion logged to console (Mock Mode). To delete permanently in Supabase Auth, add SUPABASE_SERVICE_ROLE_KEY to your .env.local",
      });
    }

    // Initialize Admin client with Service Role Key
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Delete user from public users table (and cascading order rows)
    const { error: dbDeleteError } = await supabaseAdmin.from("users").delete().eq("id", user.id);
    if (dbDeleteError) {
      console.warn("Could not delete from public.users table directly:", dbDeleteError.message);
    }

    // Delete user from Auth
    const { error: authDeleteError } = await supabaseAdmin.auth.admin.deleteUser(user.id);
    if (authDeleteError) {
      throw authDeleteError;
    }

    return NextResponse.json({
      success: true,
      message: "Account deleted successfully from Supabase.",
    });
  } catch (err: any) {
    console.error("Account deletion failed:", err);
    return NextResponse.json(
      { error: "Failed to delete account", details: err.message || err },
      { status: 500 }
    );
  }
}
