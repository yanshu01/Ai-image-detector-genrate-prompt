"use client";

import Link from "next/link";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  Mail,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import AuthShell from "@/components/auth/AuthShell";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();

  const {
    user,
    loading,
    loginWithGoogle,
    loginWithEmail,
    resetPassword,
  } = useAuth();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  async function handleEmailLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");
      setMessage("");

      await loginWithEmail(
        email.trim(),
        password
      );

      router.replace("/dashboard");
    } catch (loginError) {
      setError(
        formatFirebaseAuthError(
          loginError
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    try {
      setIsSubmitting(true);
      setError("");
      setMessage("");

      await loginWithGoogle();

      router.replace("/dashboard");
    } catch (loginError) {
      setError(
        formatFirebaseAuthError(
          loginError
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      setError(
        "Enter your email address first."
      );
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      setMessage("");

      await resetPassword(
        email.trim()
      );

      setMessage(
        "Password reset email sent. Check your inbox."
      );
    } catch (resetError) {
      setError(
        formatFirebaseAuthError(
          resetError
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading || user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950">
        <LoaderCircle className="h-10 w-10 animate-spin text-white" />
      </main>
    );
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to continue analysing images and generating model-specific prompts."
    >
      <form
        onSubmit={handleEmailLogin}
        className="mt-8 space-y-5"
      >
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium"
          >
            Email address
          </label>

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 py-3 pl-12 pr-4 text-sm outline-none transition focus:border-violet-400"
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-medium"
            >
              Password
            </label>

            <button
              type="button"
              onClick={handleForgotPassword}
              disabled={isSubmitting}
              className="text-xs font-medium text-violet-400 hover:text-violet-300"
            >
              Forgot password?
            </button>
          </div>

          <div className="relative">
            <input
              id="password"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              value={password}
              onChange={(event) =>
                setPassword(
                  event.target.value
                )
              }
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 pr-12 text-sm outline-none transition focus:border-violet-400"
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  (current) => !current
                )
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {message && (
          <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
            {message}
          </p>
        )}

        <button
  type="submit"
  disabled={isSubmitting}
  className="w-full py-4 bg-[#A38BE4] hover:bg-[#967DD9] text-white font-bold rounded-2xl shadow-[0_5px_0_#7F66C2] active:translate-y-1 active:shadow-[0_1px_0_#7F66C2] transition-all duration-100 text-lg tracking-wide mt-2 flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 disabled:active:shadow-[0_5px_0_#7F66C2]"
>
  {isSubmitting && (
    <LoaderCircle className="h-5 w-5 animate-spin" />
  )}

  Sign in
</button>
      </form>

      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-white/10" />

        <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
          or continue with
        </span>

        <div className="h-px flex-1 bg-white/10" />
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={isSubmitting}
        className="w-full py-4 bg-white hover:bg-slate-200 text-slate-950 font-bold rounded-2xl shadow-[0_5px_0_#CBD5E1] active:translate-y-1 active:shadow-[0_1px_0_#CBD5E1] transition-all duration-100 text-lg tracking-wide mt-2 flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 disabled:active:shadow-[0_5px_0_#CBD5E1]"
      >
        <GoogleIcon />
        Continue with Google
      </button>

      <p className="mt-7 text-center text-sm text-slate-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-violet-400 hover:text-violet-300"
        >
          Create account
        </Link>
      </p>
    </AuthShell>
  );
}

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
    >
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.4-.18-2.06H12v3.9h5.38a4.6 4.6 0 0 1-1.99 3.02v2.52h3.22c1.88-1.73 2.99-4.28 2.99-7.38Z"
      />

      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.89 6.61-2.39l-3.22-2.52c-.89.6-2.03.96-3.39.96-2.61 0-4.82-1.76-5.61-4.13H3.06v2.6A10 10 0 0 0 12 22Z"
      />

      <path
        fill="#FBBC05"
        d="M6.39 13.92A6 6 0 0 1 6.08 12c0-.67.12-1.31.31-1.92v-2.6H3.06A10 10 0 0 0 2 12c0 1.61.39 3.13 1.06 4.52l3.33-2.6Z"
      />

      <path
        fill="#EA4335"
        d="M12 5.95c1.47 0 2.79.51 3.83 1.5l2.87-2.87C16.95 2.95 14.7 2 12 2a10 10 0 0 0-8.94 5.48l3.33 2.6C7.18 7.71 9.39 5.95 12 5.95Z"
      />
    </svg>
  );
}

function formatFirebaseAuthError(
  error: unknown
) {
  const message =
    error instanceof Error
      ? error.message
      : "";

  if (
    message.includes(
      "auth/invalid-credential"
    )
  ) {
    return "Incorrect email or password.";
  }

  if (
    message.includes(
      "auth/user-not-found"
    )
  ) {
    return "No account exists with this email.";
  }

  if (
    message.includes(
      "auth/wrong-password"
    )
  ) {
    return "Incorrect email or password.";
  }

  if (
    message.includes(
      "auth/too-many-requests"
    )
  ) {
    return "Too many attempts. Please try again later.";
  }

  if (
    message.includes(
      "auth/popup-closed-by-user"
    )
  ) {
    return "Google sign-in was cancelled.";
  }

  return "Sign in failed. Please try again.";
}