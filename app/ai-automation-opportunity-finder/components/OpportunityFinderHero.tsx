import type { FormEvent } from "react";

type OpportunityFinderHeroProps = {
  url: string;
  error: string | null;
  isLoading: boolean;
  fillViewport?: boolean;
  onUrlChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function OpportunityFinderHero({
  url,
  error,
  isLoading,
  fillViewport = false,
  onUrlChange,
  onSubmit,
}: OpportunityFinderHeroProps) {
  return (
    <section
      className={[
        "px-4 sm:px-5 lg:px-6 xl:px-8",
        fillViewport
          ? "flex flex-1 items-center pt-22 pb-8 sm:pt-24 sm:pb-10 lg:pt-28 lg:pb-12"
          : "pt-22 pb-12 sm:pt-24",
      ].join(" ")}
    >
      <div
        className={[
          "mx-auto w-full max-w-[1500px] rounded-[28px] border border-white/10 bg-white/[0.03] px-5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] sm:px-7 lg:px-10 xl:px-12",
          fillViewport ? "py-10 sm:py-12 lg:py-14" : "py-12 sm:py-16",
        ].join(" ")}
      >
        <div className="mx-auto flex w-full max-w-[1320px] flex-col items-center text-center">
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-cyan-300/80">
            Website intelligence
          </p>
          <h1 className="w-full max-w-[1200px] text-[clamp(2.3rem,4vw,4.75rem)] font-semibold leading-[1.04] text-white">
            Find AI automation opportunities hidden across your business and customer journey.
          </h1>

          <form onSubmit={onSubmit} className="mt-6 w-full max-w-[1120px] sm:mt-7">
            <label
              htmlFor="website-url"
              className="mb-3 block text-center text-sm font-medium text-zinc-200"
            >
              Website URL
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="website-url"
                type="text"
                inputMode="url"
                autoComplete="url"
                placeholder="https://yourcompany.com"
                value={url}
                onChange={(event) => onUrlChange(event.target.value)}
                disabled={isLoading}
                className="min-h-14 flex-1 rounded-2xl border border-white/10 bg-black/30 px-4 text-base text-white outline-none transition focus:border-cyan-300/70"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="min-h-14 rounded-2xl bg-cyan-300 px-6 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? "Scanning..." : "Find AI Opportunities"}
              </button>
            </div>
            {error ? (
              <p className="mt-3 text-sm text-rose-300" role="alert">
                {error}
              </p>
            ) : null}
          </form>

          <p className="mt-6 w-full max-w-[1040px] text-base leading-7 text-zinc-300 sm:text-lg">
            Drop in a public website URL and get a fast product-style scan of the business
            model, friction points, and the most practical first automation to pursue.
          </p>
        </div>
      </div>
    </section>
  );
}
