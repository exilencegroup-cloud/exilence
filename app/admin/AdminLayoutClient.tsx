"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function isLocalDevAdminPreview() {
  if (process.env.NODE_ENV === "production") return false;
  if (typeof window === "undefined") return false;
  return ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
}

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = useMemo(() => {
    if (!supabaseUrl || !supabaseAnonKey) return null;

    return createBrowserClient(supabaseUrl, supabaseAnonKey);
  }, []);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [configError, setConfigError] = useState("");

  const handleLogout = async () => {
    if (!supabase) {
      router.push("/login");
      return;
    }

    await supabase.auth.signOut();
    router.push("/login");
  };

  useEffect(() => {
    const checkAuth = async () => {
      if (isLocalDevAdminPreview()) {
        setIsAdmin(true);
        setLoading(false);
        return;
      }

      if (!supabase) {
        setConfigError("Supabase browser credentials are not configured in this environment.");
        setLoading(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (profile?.role !== "admin") {
        router.push("/login");
        return;
      }

      setIsAdmin(true);
      setLoading(false);
    };

    void checkAuth();
  }, [router, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          <p className="text-white/60 text-sm">Authenticating...</p>
        </div>
      </div>
    );
  }

  if (configError) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-6">
        <div className="max-w-lg rounded-2xl border border-amber-500/20 bg-amber-500/10 p-6 text-center">
          <h1 className="text-xl font-semibold text-white">Admin is not configured here yet</h1>
          <p className="mt-3 text-sm leading-relaxed text-amber-100/90">
            This environment is missing the Supabase browser credentials required for admin authentication.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition-colors hover:bg-white/10"
          >
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      <nav className="border-b border-white/10 bg-[#0A0A0A]/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/admin" className="text-white font-semibold text-lg">
                Exilence Admin
              </Link>
              <div className="hidden md:flex items-center gap-6">
                {[
                  { href: "/admin", label: "Dashboard" },
                  { href: "/admin/leads", label: "Leads" },
                  { href: "/admin/linkedin-intent-posts", label: "LinkedIn Posts" },
                  { href: "/admin/lead-discovery", label: "Discovery" },
                  { href: "/admin/agent-tasks", label: "Agent Tasks" },
                  { href: "/admin/inbound-readiness-test", label: "Readiness Test" },
                  { href: "/admin/outbound-automation", label: "Outbound" },
                  { href: "/admin/ai-growth", label: "AI Growth" },
                  { href: "/admin/sequences", label: "Sequences" },
                  { href: "/admin/analytics", label: "Analytics" },
                  { href: "/admin/settings", label: "Settings" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-sm transition-colors ${
                      pathname === item.href
                        ? "text-white font-medium"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/" className="text-white/40 hover:text-white text-sm transition-colors">
                Back to Site {"->"}
              </Link>
              <button
                onClick={handleLogout}
                className="text-white/40 hover:text-red-400 text-sm transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
