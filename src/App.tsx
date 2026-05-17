import { useState, useEffect } from "react";
import { 
  Users, 
  LayoutDashboard, 
  CheckCircle2, 
  CreditCard, 
  Package, 
  Settings, 
  LogOut,
  Dumbbell,
  Clock,
  TrendingUp,
  Search,
  Bell,
  Menu,
  X,
  ChevronRight,
  Plus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useStore } from "./store/useStore";
import { api } from "./lib/api";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- MAIN WRAPPER COMPONENT ---
export default function App() {
  const { user, setUser, logout } = useStore();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  return (
    <div className="flex h-screen bg-gym-black overflow-hidden">
      {/* Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen}
        toggle={() => setSidebarOpen(!isSidebarOpen)}
        logout={logout}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-gym-black relative flex flex-col">
        <header className="h-16 sticky top-0 z-10 bg-gym-gray border-b border-gold/10 px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-white/5 rounded-md lg:hidden">
                <Menu size={20} />
              </button>
            )}
            <h2 className="text-xl font-light text-gray-300">
              {activeTab.replace("-", " ")} <span className="text-gold font-bold italic ml-2">// {new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </h2>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <input 
                placeholder="Quick search member (Name/Phone/ID)..." 
                className="w-96 bg-black border border-gold/30 rounded-full px-5 py-2 text-sm focus:outline-none focus:border-gold"
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 text-gold">
                <Search size={18} />
              </button>
            </div>
            <button className="btn-red px-4 py-2 rounded font-bold text-xs uppercase tracking-widest transition-colors h-9">
              Check-In
            </button>
          </div>
        </header>

        <div className="p-8 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TabContent activeTab={activeTab} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* FOOTER / SYSTEM BAR */}
        <div className="bg-gym-gray px-8 py-4 border-t border-gold/10 flex justify-between items-center mt-auto">
          <div className="flex items-center gap-10">
            <div className="flex flex-col">
              <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Current Node</span>
              <span className="text-xs font-medium text-gray-300">Downtown Elite - B4</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Terminal ID</span>
              <span className="text-xs font-mono text-gray-300">ELT-772-OFF</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Local Backup</span>
              <span className="text-xs font-mono text-gray-300">04:00 AM OK</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-gold text-black px-4 py-1 rounded-full text-[10px] font-bold italic tracking-tighter shadow-[0_0_15px_rgba(212,175,55,0.2)]">
              PREMIUM ENTERPRISE EDITION
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// --- SIDEBAR COMPONENT ---
function Sidebar({ activeTab, setActiveTab, isOpen, toggle, logout }: any) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "reception", label: "Reception", icon: Clock },
    { id: "members", label: "Members", icon: Users },
    { id: "plans", label: "Memberships", icon: CreditCard },
    { id: "trainers", label: "Trainers", icon: Dumbbell },
    { id: "inventory", label: "Inventory", icon: Package },
    { id: "accounting", label: "Accounting", icon: TrendingUp },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside className={cn(
      "bg-gym-gray border-r border-gold/20 transition-all duration-300 flex flex-col",
      isOpen ? "w-64" : "w-0 lg:w-20 overflow-hidden"
    )}>
      <div className="p-6 flex items-center gap-3 border-b border-gold/10 min-h-[64px]">
        <div className="w-10 h-10 bg-gold rounded flex items-center justify-center font-bold text-black text-xl italic leading-none">
          G
        </div>
        {isOpen && <span className="text-gold font-bold text-lg tracking-tighter uppercase whitespace-nowrap">TITANIUM GYM</span>}
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative group",
              activeTab === item.id 
                ? "bg-gold/10 text-gold border-l-4 border-gold rounded-l-none" 
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <item.icon size={18} className={cn(activeTab === item.id ? "text-gold" : "text-gray-500")} />
            {isOpen && <span className="text-sm font-medium">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-4 mt-auto border-t border-gold/10">
        <div className="flex items-center gap-2 text-[10px] text-green-500 font-mono mb-4">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          OFFLINE LOCAL DB ACTIVE
        </div>
        
        <div className="p-3 bg-black/50 rounded flex items-center gap-3 border border-gold/20">
          <div className="w-8 h-8 rounded-full bg-gym-red flex items-center justify-center text-xs font-bold text-white uppercase">
            {logout && "AM"}
          </div>
          {isOpen && (
            <div className="flex flex-col min-w-0">
               <span className="text-xs font-bold truncate">{logout && "Ahmed Mansour"}</span>
               <span className="text-[10px] text-gray-500 uppercase">Receptionist</span>
            </div>
          )}
        </div>
        
        <button 
          onClick={logout}
          className="mt-4 w-full flex items-center gap-3 px-4 py-2 text-gray-500 hover:text-gym-red transition-colors text-xs font-bold uppercase tracking-widest"
        >
          <LogOut size={16} />
          {isOpen && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}

// --- TAB CONTENT SWITCHER ---
function TabContent({ activeTab }: { activeTab: string }) {
  switch (activeTab) {
    case "dashboard": return <DashboardView />;
    case "reception": return <ReceptionView />;
    case "members": return <MembersView />;
    case "plans": return <MembershipPlansView />;
    default: return <div className="text-white/20 italic">Module under construction...</div>;
  }
}

// --- LOGIN SCREEN ---
function LoginScreen({ onLogin }: { onLogin: (user: any) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [authMode, setAuthMode] = useState<"pass" | "pin">("pass");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = authMode === "pass" 
        ? await api.post("/api/auth/login", { username, password })
        : await api.post("/api/auth/pin", { pin });
      onLogin(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gym-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gold/5 blur-[120px] rounded-full" />
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-gym-red/5 blur-[80px] rounded-full" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-gym-gray/50 backdrop-blur-xl border border-white/10 rounded-2xl p-10 relative shadow-2xl"
      >
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gold rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(212,175,55,0.4)] rotate-3">
            <Dumbbell className="text-black" size={40} />
          </div>
          <h1 className="text-4xl font-display font-black italic tracking-tighter text-white">GOLD<span className="text-gold">X</span></h1>
          <p className="text-white/40 uppercase tracking-[0.2em] text-[10px] mt-2">Enterprise Gym Management</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-6">
          {authMode === "pass" ? (
            <>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest block ml-1">Username</label>
                <input 
                  className="w-full input-premium py-3" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest block ml-1">Password</label>
                <input 
                  type="password"
                  className="w-full input-premium py-3" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="admin123" 
                />
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest block text-center">Quick Access PIN</label>
              <div className="flex justify-center gap-2">
                <input 
                  autoFocus
                  type="password"
                  maxLength={4}
                  className="w-32 input-premium py-4 text-center text-2xl tracking-[0.5em]" 
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="1234" 
                />
              </div>
            </div>
          )}

          {error && (
            <motion.p 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-gym-red text-[10px] uppercase font-bold text-center mt-2 p-2 bg-gym-red/10 rounded border border-gym-red/20"
            >
              {error}
            </motion.p>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-gold justify-center py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                Processing...
              </span>
            ) : (
              authMode === "pass" ? "Access Matrix" : "Verify PIN"
            )}
          </button>
        </form>

        <div className="mt-8 text-center space-y-4">
          <button 
            onClick={() => {
              setAuthMode(authMode === "pass" ? "pin" : "pass");
              setError("");
            }}
            className="text-[10px] font-bold text-gold hover:text-white uppercase tracking-widest transition-colors"
          >
            Switch to {authMode === "pass" ? "PIN Access" : "Full Credentials"}
          </button>
          
          <div className="bg-white/5 p-3 rounded-lg border border-white/5">
            <p className="text-[9px] text-white/30 uppercase tracking-[0.2em] mb-1">Testing Credentials</p>
            <p className="text-[10px] text-white/60 font-mono">User: admin / Pass: admin123</p>
            <p className="text-[10px] text-white/60 font-mono">PIN: 1234</p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/5 text-center">
          <p className="text-[8px] text-white/20 uppercase tracking-widest italic">Offline Deployment • V4.2.0 • Matrix Certified</p>
        </div>
      </motion.div>
    </div>
  );
}

// --- VIEW COMPONENTS ---

function DashboardView() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get("/api/stats").then(setStats);
  }, []);

  if (!stats) return <div className="animate-pulse flex gap-4"><div className="w-64 h-32 bg-white/5 rounded-lg" /></div>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Active Members" value={stats.activeMembers} icon={Users} color="gold" />
        <StatCard label="Today Revenue" value={`$${stats.todayRevenue}`} icon={TrendingUp} color="green" />
        <StatCard label="Check-ins Today" value={stats.todayAttendance} icon={Clock} color="purple" />
        <StatCard label="Monthly Revenue" value={`$${stats.monthlyRevenue}`} icon={CreditCard} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* RECENT ATTENDANCE */}
        <div className="lg:col-span-2 bg-gym-gray rounded-xl border border-gold/10 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gold/10 flex justify-between items-center">
            <h2 className="text-sm uppercase font-bold tracking-widest text-gold italic">Recent Activity</h2>
            <span className="text-[10px] text-gray-500 font-mono">Matrix Sync (Local)</span>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[10px] uppercase text-gray-500 bg-black/30">
                <tr>
                  <th className="px-6 py-4 font-bold">Member</th>
                  <th className="px-6 py-4 font-bold">Plan</th>
                  <th className="px-6 py-4 font-bold text-center">Time In</th>
                  <th className="px-6 py-4 font-bold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/5">
                {[1,2,3,4,5].map(i => (
                  <tr key={i} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 bg-black/50 border border-gold/20 rounded flex items-center justify-center font-bold text-gold text-xs leading-none">
                        #{i}
                      </div>
                      <div>
                        <div className="text-sm font-medium">David Henderson</div>
                        <div className="text-[10px] text-gray-500 font-mono">ID: #4059</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400 font-mono">Annual Elite</td>
                    <td className="px-6 py-4 text-xs font-mono text-center text-gold">09:42 AM</td>
                    <td className="px-6 py-4 text-right">
                      <span className="px-2 py-0.5 bg-green-900/20 text-green-400 text-[10px] rounded border border-green-500/20 font-bold uppercase">ACTIVE</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* QUICK ACTIONS / ALERTS */}
        <div className="flex flex-col gap-6">
          <div className="bg-gym-gray p-6 rounded-xl border border-gold/10">
            <h3 className="text-xs uppercase font-bold text-gold mb-6 border-b border-gold/10 pb-2">Expiring Today</h3>
            <div className="space-y-4">
              {[1, 2].map(i => (
                <div key={i} className="p-4 bg-black rounded-lg border border-gym-red/20 group hover:border-gym-red transition-all cursor-pointer">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold uppercase">Shadow Ninja</span>
                    <span className="text-[10px] text-gym-red font-black">X</span>
                  </div>
                  <p className="text-[10px] text-gray-500 uppercase">Plan: VIP Monthly</p>
                  <button className="mt-4 w-full bg-gold hover:bg-gold-hover text-black text-[10px] font-bold py-2 rounded transition-all">
                    QUICK RENEW
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 bg-linear-to-br from-gym-gray to-black p-6 rounded-xl border border-gold/10 flex flex-col justify-between">
            <div>
              <h3 className="text-xs uppercase font-bold text-gray-500 mb-2 tracking-widest">Daily Cash Balance</h3>
              <div className="text-3xl font-light font-display text-white">$2,840.50</div>
              <p className="text-[10px] text-gray-600 font-mono mt-2 uppercase tracking-tighter">Last sync: 10 mins ago</p>
            </div>
            <div className="space-y-2 mt-8">
              <button className="w-full py-3 bg-black/50 hover:bg-black text-gold border border-gold/20 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all">
                Financial Report
              </button>
              <button className="w-full py-3 bg-black/50 hover:bg-black text-gold border border-gold/20 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all">
                Inventory Check
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: any) {
  return (
    <div className="bg-gym-gray p-5 rounded-xl border border-gold/10">
      <p className="text-gray-500 text-[10px] uppercase font-bold mb-1 tracking-widest">{label}</p>
      <p className={cn(
        "text-3xl font-light tracking-tight",
        color === "gold" ? "text-gold" : color === "red" ? "text-gym-red" : "text-white"
      )}>{value}</p>
      <div className="mt-4 h-1 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: "75%" }}
          className={cn(
            "h-full rounded-full shadow-[0_0_10px_rgba(212,175,55,0.3)]",
            color === "gold" ? "bg-gold" : color === "red" ? "bg-gym-red" : "bg-white/20"
          )} 
        />
      </div>
    </div>
  );
}

function ReceptionView() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [memberId, setMemberId] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    refresh();
  }, []);

  const refresh = () => api.get("/api/attendance/today").then(setAttendance);

  const handleCheckIn = async (e: any) => {
    e.preventDefault();
    if (!memberId) return;
    setLoading(true);
    try {
      await api.post("/api/attendance/check-in", { memberId });
      setMemberId("");
      refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-6">
        <div className="card-premium border-gold/20">
          <h3 className="text-sm font-bold uppercase tracking-widest text-gold mb-6 flex items-center gap-2">
            <Clock size={16} /> Fast Access
          </h3>
          <form onSubmit={handleCheckIn} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest block ml-1">Scan or ID</label>
              <input 
                autoFocus
                className="w-full input-premium py-4 text-center text-xl font-mono" 
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                placeholder="000 000" 
              />
            </div>
            <button disabled={loading} className="w-full btn-gold justify-center py-4">
              {loading ? "Verifying..." : "Register Entry"}
            </button>
          </form>
        </div>

        <div className="card-premium">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-6">Quick Stats</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gym-black/50 p-4 rounded-lg">
              <p className="text-[8px] text-white/30 uppercase tracking-widest mb-1">In Gym</p>
              <p className="text-xl font-black italic">{attendance.length}</p>
            </div>
            <div className="bg-gym-black/50 p-4 rounded-lg">
              <p className="text-[8px] text-white/30 uppercase tracking-widest mb-1">Peak Hour</p>
              <p className="text-xl font-black italic text-gold">18:00</p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 card-premium">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white/60">Today's Presence</h3>
          <div className="flex gap-2">
            <div className="h-2 w-2 rounded-full bg-gym-red animate-pulse" />
            <span className="text-[10px] text-white/40 uppercase font-bold">Live Traffic</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5 text-[10px] text-white/20 uppercase tracking-widest">
                <th className="pb-4 text-left font-black">Member</th>
                <th className="pb-4 text-left font-black text-center">In Time</th>
                <th className="pb-4 text-left font-black text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {attendance.map((entry) => (
                <tr key={entry.id} className="group">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center font-bold text-white/40">
                        {entry.member_name[0]}
                      </div>
                      <p className="text-xs font-bold uppercase">{entry.member_name}</p>
                    </div>
                  </td>
                  <td className="py-4 text-center">
                    <p className="text-xs font-mono text-gold">{new Date(entry.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </td>
                  <td className="py-4 text-right">
                    <span className="px-3 py-1 bg-white/5 text-[10px] font-bold uppercase text-white/40 rounded-full">On Floor</span>
                  </td>
                </tr>
              ))}
              {attendance.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-20 text-center text-white/5 text-sm italic">No entries registered yet today</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MembersView() {
  const [members, setMembers] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({ id: "", name: "", phone: "", address: "", plan_id: "" });

  useEffect(() => {
    refresh();
  }, []);

  const refresh = () => {
    api.get("/api/members").then(setMembers);
    api.get("/api/membership-plans").then(setPlans);
  };

  const handleAdd = async (e: any) => {
    e.preventDefault();
    await api.post("/api/members", formData);
    setShowAdd(false);
    setFormData({ id: "", name: "", phone: "", address: "", plan_id: "" });
    refresh();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="relative group">
          <h1 className="text-4xl font-display font-black italic tracking-tighter text-white">Member Core</h1>
          <div className="absolute -bottom-2 left-0 w-12 h-1 bg-gold" />
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-gold">
          <Plus size={18} /> Add New Elite
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {members.map(member => (
          <div key={member.id} className="card-premium hover:border-gold/20 transition-all flex gap-6">
            <div className="w-24 h-24 bg-gym-black border border-white/10 rounded-xl flex-shrink-0 flex items-center justify-center text-3xl font-black italic text-white/5">
              {member.id.substring(0, 3)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-base font-black uppercase tracking-tight truncate">{member.name}</h3>
                <span className={cn(
                  "px-2 py-0.5 rounded-[4px] text-[8px] font-black uppercase tracking-widest",
                  member.status === "active" ? "bg-gold/10 text-gold" : "bg-gym-red/10 text-gym-red"
                )}>
                  {member.status}
                </span>
              </div>
              <div className="space-y-3">
                <p className="text-[10px] text-white/40 uppercase font-bold flex items-center gap-2">
                  <Package size={10} className="text-gold" /> {member.plan_name || "No Active Plan"}
                </p>
                <div className="h-1.5 bg-gym-black rounded-full overflow-hidden flex">
                  <div className="h-full bg-gold w-3/4 shadow-[0_0_10px_rgba(212,175,55,0.4)]" />
                </div>
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-white/40 uppercase">Expiring</span>
                  <span className="text-gold">{member.expiry_date ? new Date(member.expiry_date).toLocaleDateString() : "N/A"}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for adding member */}
      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAdd(false)}
              className="absolute inset-0 bg-gym-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-xl bg-gym-gray border border-white/10 rounded-xl p-8 shadow-2xl"
            >
              <h2 className="text-2xl mb-8">Onboard New Elite</h2>
              <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase">Registration ID</label>
                  <input className="w-full input-premium" required value={formData.id} onChange={e => setFormData({...formData, id: e.target.value})} placeholder="Elite-001" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase">Full Name</label>
                  <input className="w-full input-premium" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase">Phone No.</label>
                  <input className="w-full input-premium" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+1 234..." />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase">Select Plan</label>
                  <select 
                    className="w-full input-premium appearance-none" 
                    required 
                    value={formData.plan_id} 
                    onChange={e => setFormData({...formData, plan_id: e.target.value})}
                  >
                    <option value="">Select Plan...</option>
                    {plans.map(p => <option key={p.id} value={p.id}>{p.name} - ${p.price}</option>)}
                  </select>
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase">Address</label>
                  <textarea rows={2} className="w-full input-premium" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                </div>
                <div className="col-span-2 pt-4 flex gap-4">
                  <button type="submit" className="flex-1 btn-gold justify-center">Commit to Matrix</button>
                  <button type="button" onClick={() => setShowAdd(false)} className="flex-1 btn-outline justify-center">Abort</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MembershipPlansView() {
  const [plans, setPlans] = useState<any[]>([]);

  useEffect(() => {
    api.get("/api/membership-plans").then(setPlans);
  }, []);

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-display font-black italic tracking-tighter text-white">Elite Programs</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {plans.map(plan => (
          <div key={plan.id} className={cn(
            "card-premium relative overflow-hidden flex flex-col group transition-all hover:scale-[1.02]",
            plan.name.includes("VIP") ? "border-gold/40 shadow-[0_0_30px_rgba(212,175,55,0.15)]" : ""
          )}>
            {plan.name.includes("VIP") && (
              <div className="absolute top-4 -right-12 bg-gold text-black text-[8px] font-black uppercase px-12 py-1 rotate-45">Special</div>
            )}
            <div className="mb-6">
              <h3 className="text-xl font-black uppercase tracking-tight mb-2 group-hover:text-gold transition-colors">{plan.name}</h3>
              <p className="text-xs text-white/40">{plan.description}</p>
            </div>
            <div className="flex items-baseline gap-2 mb-8">
              <span className="text-4xl font-black italic">${plan.price}</span>
              <span className="text-[10px] text-white/30 uppercase font-bold">/ {plan.duration_months} Months</span>
            </div>
            <div className="space-y-4 mb-10 flex-1">
              {["Full Gym Access", "24/7 Matrix Entry", "Digital ID Card", "Elite Support"].map(f => (
                <div key={f} className="flex items-center gap-3 text-xs text-white/60">
                  <CheckCircle2 size={14} className="text-gold" /> {f}
                </div>
              ))}
            </div>
            <button className="btn-gold w-full justify-center">Manage Logistics</button>
          </div>
        ))}
      </div>
    </div>
  );
}
