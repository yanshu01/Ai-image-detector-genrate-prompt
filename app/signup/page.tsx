"use client";

import Link from "next/link";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  Mail,
  UserRound,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import AuthShell from "@/components/auth/AuthShell";
import { useAuth } from "@/context/AuthContext";

export default function SignupPage() {
  const router = useRouter();

  const {
    user,
    loading,
    signupWithEmail,
    loginWithGoogle,
  } = useAuth();

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  async function handleSignup(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (password.length < 6) {
      setError(
        "Password must be at least 6 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        "Passwords do not match."
      );
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      await signupWithEmail({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      router.replace("/dashboard");
    } catch (signupError) {
      setError(
        formatSignupError(
          signupError
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignup() {
    try {
      setIsSubmitting(true);
      setError("");

      await loginWithGoogle();

      router.replace("/dashboard");
    } catch (signupError) {
      setError(
        formatSignupError(
          signupError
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
      title="Create your account"
      description="Join the platform to analyse images, generate prompts and save your work."
    >
      <form
        onSubmit={handleSignup}
        className="mt-8 space-y-5"
      >
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-medium"
          >
            Full name
          </label>

          <div className="relative">
            <UserRound className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />

            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              required
              autoComplete="name"
              placeholder="Your full name"
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 py-3 pl-12 pr-4 text-sm outline-none transition focus:border-violet-400"
            />
          </div>
        </div>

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
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium"
          >
            Password
          </label>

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
              autoComplete="new-password"
              placeholder="At least 6 characters"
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
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="mb-2 block text-sm font-medium"
          >
            Confirm password
          </label>

          <input
            id="confirm-password"
            type={
              showPassword
                ? "text"
                : "password"
            }
            value={confirmPassword}
            onChange={(event) =>
              setConfirmPassword(
                event.target.value
              )
            }
            required
            autoComplete="new-password"
            placeholder="Repeat your password"
            className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm outline-none transition focus:border-violet-400"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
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

          Create account
        </button>
      </form>

      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-white/10" />

        <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
          or
        </span>

        <div className="h-px flex-1 bg-white/10" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignup}
        disabled={isSubmitting}
        className="w-full py-4 bg-white hover:bg-slate-200 text-slate-950 font-bold rounded-2xl shadow-[0_5px_0_#CBD5E1] active:translate-y-1 active:shadow-[0_1px_0_#CBD5E1] transition-all duration-100 text-lg tracking-wide mt-2 flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 disabled:active:shadow-[0_5px_0_#CBD5E1]"
      >
        Continue with Google
      </button>

      <p className="mt-7 text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-violet-400 hover:text-violet-300"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

function formatSignupError(
  error: unknown
) {
  const message =
    error instanceof Error
      ? error.message
      : "";

  if (
    message.includes(
      "auth/email-already-in-use"
    )
  ) {
    return "An account already exists with this email.";
  }

  if (
    message.includes(
      "auth/invalid-email"
    )
  ) {
    return "Enter a valid email address.";
  }

  if (
    message.includes(
      "auth/weak-password"
    )
  ) {
    return "Choose a stronger password.";
  }

  if (
    message.includes(
      "auth/popup-closed-by-user"
    )
  ) {
    return "Google sign-up was cancelled.";
  }

  return "Account creation failed. Please try again.";
}