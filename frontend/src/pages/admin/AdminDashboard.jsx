import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home, LogOut, Inbox, Building2, FileText, Sparkles, Loader2,
  Phone, Mail, MapPin, Trash2, Search,
} from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const TABS = [
  { key: "", label: "All Leads", icon: Inbox },
  { key: "listing", label: "Property Listings", icon: Building2 },
  { key: "contact", label: "Contact Enquiries", icon: FileText },
];

const STATUS = [
  { v: "new", c: "bg-primary/15 text-primary border-primary/30" },
  { v: "contacted", c: "bg-blue-500/15 text-blue-300 border-blue-500/30" },
  { v: "closed", c: "bg-white/5 text-muted-foreground border-white/10" },
];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("");
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({ total: 0, listing: 0, contact: 0, new: 0 });
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  const loadStats = useCallback(() => {
    api.get("/admin/stats").then((r) => setStats(r.data)).catch(() => {});
  }, []);

  const loadLeads = useCallback(() => {
    setLoading(true);
    api
      .get("/admin/leads", { params: tab ? { lead_type: tab } : {} })
      .then((r) => setLeads(r.data))
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  }, [tab]);

  useEffect(() => { loadLeads(); }, [loadLeads]);
  useEffect(() => { loadStats(); }, [loadStats]);

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  const changeStatus = async (id, status) => {
    try {
      await api.patch(`/admin/leads/${id}`, { status });
      setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, status } : l)));
      loadStats();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/admin/leads/${id}`);
      setLeads((ls) => ls.filter((l) => l.id !== id));
      loadStats();
      toast.success("Lead deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const filtered = leads.filter((l) => {
    if (!q) return true;
    const s = `${l.name} ${l.phone} ${l.email || ""} ${l.property_address || ""} ${l.property_type || ""}`.toLowerCase();
    return s.includes(q.toLowerCase());
  });

  const statCards = [
    { label: "Total Leads", value: stats.total, icon: Inbox },
    { label: "New", value: stats.new, icon: Sparkles },
    { label: "Property Listings", value: stats.listing, icon: Building2 },
    { label: "Contact Enquiries", value: stats.contact, icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-background flex" data-testid="admin-dashboard">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-white/10 bg-secondary/30 p-6 fixed inset-y-0">
        <div className="flex items-center gap-2.5 mb-10">
          <span className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
            <Home className="w-5 h-5" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">Property <span className="text-primary">Being</span></span>
        </div>
        <nav className="flex flex-col gap-1">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)} data-testid={`sidebar-tab-${t.key || "all"}`} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${tab === t.key ? "bg-primary/15 text-primary" : "text-foreground/70 hover:bg-white/5"}`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto pt-6 border-t border-white/10">
          <a href="/" target="_blank" rel="noreferrer" className="block text-xs text-muted-foreground hover:text-primary mb-4" data-testid="sidebar-view-site">View website ↗</a>
          <button onClick={handleLogout} data-testid="sidebar-logout-btn" className="flex items-center gap-2 text-sm text-foreground/70 hover:text-red-300 transition-colors">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 lg:ml-64">
        {/* Topbar */}
        <header className="sticky top-0 z-10 bg-background/70 backdrop-blur-xl border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-semibold tracking-tight">Leads Dashboard</h1>
            <p className="text-xs text-muted-foreground">Signed in as {user?.email}</p>
          </div>
          <button onClick={handleLogout} data-testid="topbar-logout-btn" className="lg:hidden flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </header>

        <div className="p-6 space-y-8">
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((s) => (
              <div key={s.label} data-testid={`stat-${s.label.toLowerCase().replace(/\s/g, "-")}`} className="rounded-2xl border border-white/10 bg-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="overline text-muted-foreground">{s.label}</span>
                  <s.icon className="w-4 h-4 text-primary" />
                </div>
                <p className="font-display text-3xl font-semibold">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Mobile tabs */}
          <div className="lg:hidden flex gap-2 overflow-x-auto pb-1">
            {TABS.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)} data-testid={`mobile-tab-${t.key || "all"}`} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${tab === t.key ? "bg-primary text-primary-foreground" : "border border-white/10 bg-card"}`}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} data-testid="lead-search-input" placeholder="Search leads..." className="w-full rounded-full bg-card border border-white/10 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-primary transition-colors" />
          </div>

          {/* Leads */}
          {loading ? (
            <div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-card p-16 text-center" data-testid="leads-empty">
              <Inbox className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No leads yet.</p>
            </div>
          ) : (
            <div className="grid gap-4" data-testid="leads-list">
              {filtered.map((l) => (
                <div key={l.id} data-testid={`lead-row-${l.id}`} className="rounded-2xl border border-white/10 bg-card p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1 min-w-[200px]">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-display text-lg font-medium tracking-tight">{l.name}</h3>
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${l.lead_type === "listing" ? "border-primary/30 bg-primary/10 text-primary" : "border-blue-500/30 bg-blue-500/10 text-blue-300"}`}>
                          {l.lead_type === "listing" ? "Listing" : "Contact"}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{new Date(l.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>

                      <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
                        <span className="flex items-center gap-2 text-foreground/80"><Phone className="w-4 h-4 text-primary" /> {l.phone}</span>
                        {l.email && <span className="flex items-center gap-2 text-foreground/80 break-all"><Mail className="w-4 h-4 text-primary" /> {l.email}</span>}
                        {l.property_address && <span className="flex items-center gap-2 text-foreground/80"><MapPin className="w-4 h-4 text-primary" /> {l.property_address}</span>}
                        {l.property_type && <span className="flex items-center gap-2 text-foreground/80"><Building2 className="w-4 h-4 text-primary" /> {l.property_type}{l.purpose ? ` · ${l.purpose}` : ""}</span>}
                      </div>
                      {l.message && <p className="mt-3 rounded-xl bg-secondary/40 border border-white/10 p-3 text-sm text-muted-foreground">{l.message}</p>}
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <select value={l.status} onChange={(e) => changeStatus(l.id, e.target.value)} data-testid={`lead-status-${l.id}`} className={`rounded-full border px-3 py-1.5 text-xs font-medium outline-none cursor-pointer ${STATUS.find((s) => s.v === l.status)?.c || ""}`}>
                        {STATUS.map((s) => <option key={s.v} value={s.v} className="bg-card text-foreground">{s.v}</option>)}
                      </select>
                      <button onClick={() => remove(l.id)} data-testid={`lead-delete-${l.id}`} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-red-300 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
