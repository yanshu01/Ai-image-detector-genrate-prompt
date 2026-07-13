import type { ReactNode } from "react";
import {
  ImageIcon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface AuthShellProps {
  children: ReactNode;
  title: string;
  description: string;
}

export default function AuthShell({
  children,
  title,
  description,
}: AuthShellProps) {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="grid min-h-screen lg:grid-cols-2">
        <section className="relative hidden overflow-hidden border-r border-white/10 bg-gradient-to-br from-violet-950 via-slate-950 to-blue-950 p-12 lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(139,92,246,0.25),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.2),transparent_35%)]" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500">
                <Sparkles className="h-5 w-5" />
              </div>

              <div>
                <p className="font-semibold">
                  AI Image Detector
                </p>

                <p className="text-xs text-slate-400">
                  Vision and prompt studio
                </p>
              </div>
            </div>

            <div className="mt-20 max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-violet-300">
                AI-powered creativity
              </p>

              <h1 className="mt-5 text-5xl font-bold leading-tight">
                Analyse images and create
                better generation prompts.
              </h1>

              <p className="mt-6 text-lg leading-8 text-slate-300">
                Detect AI-generated images,
                combine visual references and
                produce prompts optimized for
                your preferred image model.
              </p>
            </div>
          </div>

          <div className="relative z-10 grid gap-4 sm:grid-cols-3">
            <Feature
              icon={<ImageIcon className="h-5 w-5" />}
              title="Image Analysis"
            />

            <Feature
              icon={<Sparkles className="h-5 w-5" />}
              title="Smart Prompts"
            />

            <Feature
              icon={<ShieldCheck className="h-5 w-5" />}
              title="Private History"
            />
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <div className="inline-flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500">
                  <Sparkles className="h-5 w-5" />
                </div>

                <p className="font-semibold">
                  AI Image Detector
                </p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur sm:p-8">
              <div>
                <h2 className="text-3xl font-bold">
                  {title}
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {description}
                </p>
              </div>

              {children}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

interface FeatureProps {
  icon: ReactNode;
  title: string;
}

function Feature({
  icon,
  title,
}: FeatureProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
      <div className="text-violet-300">
        {icon}
      </div>

      <p className="mt-3 text-sm font-medium">
        {title}
      </p>
    </div>
  );
}