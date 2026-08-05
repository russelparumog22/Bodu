import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const logPath = path.join(process.cwd(), "confirmed_users.log");
    const logEntry = `[${new Date().toISOString()}] CONFIRMED: ${email}\n`;
    fs.appendFileSync(logPath, logEntry);

    console.log(`\n=======================================================\n[AUTH CONFIRMATION] User email confirmed: ${email}\n=======================================================\n`);

    return NextResponse.json({ success: true, email });
  } catch (error: any) {
    console.error("Error logging confirmation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
