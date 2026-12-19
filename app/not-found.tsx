import type { Metadata } from "next";
import Link from "next/link";
import { Home, ArrowRight } from "lucide-react";

// Own title and no canonical, so 404s are not mistaken for the homepage.
export const metadata: Metadata = {
  title: "Page Not Found | Exilence",
  description: "The page you are looking for does not exist or has been moved.",
  alternates: { canonical: null },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0B0C] px-6">
      <div className="text-center">
        <h1 className="text-[clamp(4rem,10vw,8rem)] font-bold text-white leading-none mb-4">
          404
        </h1>
        <p className="text-xl md:text-2xl text-[#D4D4D8] mb-8">
          Page not found
        </p>
        <p className="text-[#D4D4D8] mb-12 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#0B0B0C] font-semibold rounded-lg hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105"
        >
          <Home className="w-5 h-5" />
          Back to Home
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
