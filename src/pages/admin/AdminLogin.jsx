import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";
import BUSINESS from "../../data/business";
import SupabaseSetupNotice from "../../components/SupabaseSetupNotice";
import { isSupabaseConfigured } from "../../lib/supabaseClient";
import { requestPasswordReset } from "../../lib/api";

const inputClass =
  "w-full bg-transparent border-0 border-b border-outline-variant focus:border-primary focus:ring-0 px-0 py-2 font-body-md text-body-md text-on-surface transition-colors";

export default function AdminLogin() {
  const { isAuthenticated, login } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // "login" | "forgot" (asking for a reset link) | "sent" (link requested)
  const [mode, setMode] = useState("login");
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const switchMode = (next) => {
    setMode(next);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    if (mode === "forgot") {
      try {
        await requestPasswordReset(email);
        setMode("sent");
      } catch (err) {
        setError(err.message);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const { error: loginError } = await login(email, password);
    setSubmitting(false);
    if (loginError) {
      setError(loginError);
      return;
    }
    const dest = location.state?.from || "/admin";
    navigate(dest, { replace: true });
  };

  let content;
  if (mode === "sent") {
    content = (
      <div className="text-center space-y-4">
        <span className="material-symbols-outlined text-[40px] text-primary">mark_email_read</span>
        <p className="font-body-md text-body-md text-on-surface-variant">
          If <b className="text-on-surface">{email}</b> belongs to a staff account, a link to set a new password is on its way.
          It works once and expires after 24 hours. Check your spam folder if it doesn't arrive.
        </p>
        <button type="button" onClick={() => switchMode("login")} className="font-label-caps text-label-caps text-primary underline">
          Back to sign in
        </button>
      </div>
    );
  } else {
    const forgot = mode === "forgot";
    content = (
      <>
        {forgot && (
          <p className="font-body-md text-body-md text-on-surface-variant text-center">
            Enter your staff email and we'll send you a link to set a new password.
          </p>
        )}
        <div className="space-y-2">
          <label className="font-label-caps text-label-caps text-on-surface" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoFocus
            required={forgot}
            autoComplete="username"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {forgot && error && <p className="text-error text-sm">{error}</p>}
        </div>
        {!forgot && (
          <div className="space-y-2">
            <label className="font-label-caps text-label-caps text-on-surface" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <p className="text-error text-sm">{error}</p>}
          </div>
        )}
        <button
          type="submit"
          disabled={submitting || !isSupabaseConfigured}
          className="w-full bg-primary text-on-primary py-3 rounded font-label-caps text-label-caps uppercase tracking-widest hover:bg-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {forgot ? (submitting ? "Sending…" : "Send Reset Link") : submitting ? "Signing In…" : "Sign In"}
        </button>
        <div className="text-center">
          <button
            type="button"
            onClick={() => switchMode(forgot ? "login" : "forgot")}
            className="font-label-caps text-label-caps text-primary underline"
          >
            {forgot ? "Back to sign in" : "Forgot password?"}
          </button>
        </div>
        <p className="text-xs text-on-surface-variant text-center opacity-70">Staff accounts are by invitation.</p>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-gutter">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-surface border border-outline-variant/30 rounded-xl p-8 space-y-6"
      >
        <div className="text-center">
          <h1 className="font-display-lg text-headline-md text-primary mb-2">{BUSINESS.shortName}</h1>
          <p className="font-label-caps text-label-caps text-outline uppercase tracking-widest">Admin Panel</p>
        </div>

        <SupabaseSetupNotice />

        {content}
      </form>
    </div>
  );
}
