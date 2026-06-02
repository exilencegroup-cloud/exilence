import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "../../lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const { memory, score, plan_summary } = await request.json();

    const followUpData = {
      name: memory.name || "Unknown",
      email: memory.email || null,
      industry: memory.industry || "Not specified",
      problem: memory.mainProblem || "Not specified",
      revenue: memory.revenue || "Not specified",
      score,
      plan_summary,
      created_at: new Date().toISOString(),
    };

    // Try to store to Supabase if available
    try {
      const supabase = await getSupabaseClient();
      if (!supabase) throw new Error("Supabase not configured");

      const { data, error } = await supabase
        .from('follow_ups')
        .insert([followUpData])
        .select();

      if (!error) {
        return NextResponse.json({
          success: true,
          data: data?.[0],
          message: "Follow-up data stored successfully"
        });
      }
    } catch (supabaseError) {
      console.log("Supabase not configured, using fallback");
    }

    // Fallback to logging if Supabase fails or is not configured
    console.log("Follow-up data (fallback):", followUpData);
    return NextResponse.json({
      success: true,
      data: followUpData,
      message: "Follow-up data logged (database unavailable)",
      fallback: true
    });
  } catch (error) {
    console.error("Follow-up API error:", error);
    return NextResponse.json(
      { error: "Failed to store follow-up data" },
      { status: 500 }
    );
  }
}
