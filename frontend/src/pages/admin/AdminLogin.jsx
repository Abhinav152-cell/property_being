import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Home, Loader2, Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatApiErrorDetail } from "@/lib/api";

export default function AdminLogin() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate("/admin", { replace: true });
  }, [user, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-5" data-testid="admin-login-page">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2.5 justify-center mb-8">
          <span className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
            <Home className="w-5 h-5" />
          </span>
          <span className="font-display text-2xl font-semibold tracking-tight">
            Property <span className="text-primary">Being</span>
          </span>
        </div>

        <form onSubmit={submit} data-testid="admin-login-form" className="rounded-2xl border border-white/10 bg-card p-8">
          <div className="flex items-center gap-2 mb-6">
            <Lock className="w-4 h-4 text-primary" />
            <h1 className="font-display text-xl font-medium tracking-tight">Admin Login</h1>
          </div>

          {error && (
            <div data-testid="admin-login-error" className="mb-5 rounded-lg border border-destructive/40 bg-destructive/15 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <label className="block mb-4">
            <span className="text-sm font-medium text-foreground/85">Email</span>
            <input data-testid="admin-email-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-xl bg-secondary/60 border border-white/10 px-4 py-3 text-sm outline-none focus:border-primary transition-colors" placeholder="admin@propertybeing.com" />
          </label>
          <label className="block mb-6">
            <span className="text-sm font-medium text-foreground/85">Password</span>
            <input data-testid="admin-password-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-xl bg-secondary/60 border border-white/10 px-4 py-3 text-sm outline-none focus:border-primary transition-colors" placeholder="••••••••" />
          </label>

          <button type="submit" disabled={loading} data-testid="admin-login-btn" className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/85 transition-colors disabled:opacity-60">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
