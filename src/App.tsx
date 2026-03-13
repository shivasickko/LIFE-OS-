import { useState, useEffect, useCallback, useRef, ChangeEvent, FC } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import { 
  Shield, 
  User, 
  BarChart3, 
  Wallet, 
  Settings, 
  LayoutDashboard, 
  Bell, 
  Swords, 
  Leaf, 
  Mail, 
  PlusCircle, 
  CheckCircle2, 
  Play,
  MapPin,
  Coins,
  Brain,
  X,
  Tag,
  Trophy,
  FileText,
  Skull,
  Zap,
  TrendingUp,
  Award,
  Flame,
  LogOut
} from 'lucide-react';

// --- Types ---

type View = 'profile' | 'analytics' | 'ledger' | 'xp' | 'archetype-quiz';

interface Quest {
  id: string;
  title: string;
  type: string;
  status: 'In Progress' | 'Available' | 'Suspended' | 'Completed';
  icon: any;
  progress?: number;
  location?: string;
  reward?: string;
  description?: string;
}

interface HeroStats {
  health: number;
  growth: number;
  productivity: number;
  social: number;
  focus: number;
  charisma: number;
  wealth: number;
  confidence: number;
  level: number;
  xp: number;
  maxXp: number;
  gold: number;
  archetype: string;
  description: string;
  evidence: string[];
  rpg: {
    class: string;
    subclass: string;
    alignment: string;
    str: number;
    dex: number;
    int: number;
    wis: number;
    cha: number;
  };
  boss_quest: {
    title: string;
    description: string;
    reward: string;
    difficulty: string;
  } | null;
  debuffs: string[];
  achievements: { title: string; icon: any; date: string }[];
  total_transactions: number;
  categories_breakdown: { [key: string]: number };
  xpHistory?: { id: string; reason: string; amount: number; date: string; type: 'quest' | 'habit' | 'level_up' | 'achievement' }[];
}

// --- Components ---

const Toast: FC<{ message: string, type?: 'success' | 'info', onClose: () => void }> = ({ message, type = 'success', onClose }) => (
  <motion.div 
    initial={{ opacity: 0, y: 50, x: '-50%' }}
    animate={{ opacity: 1, y: 0, x: '-50%' }}
    exit={{ opacity: 0, y: 20, x: '-50%' }}
    className="fixed bottom-10 left-1/2 z-50 px-6 py-3 rounded-2xl glass-panel shadow-3d-lg border-primary/30 flex items-center gap-3 min-w-[300px]"
  >
    <div className={`size-2 rounded-full ${type === 'success' ? 'bg-emerald-500' : 'bg-primary'} animate-pulse`} />
    <p className="text-sm font-bold text-white flex-1">{message}</p>
    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
      <X className="size-4" />
    </button>
  </motion.div>
);

const CircularProgress: FC<{ value: number, color: string, label: string, delay?: number }> = ({ value, color, label, delay = 0 }) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative size-20 flex items-center justify-center">
        <svg className="size-full -rotate-90">
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth="8"
            className="text-white/5"
          />
          <motion.circle
            cx="40"
            cy="40"
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, delay, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-black" style={{ color }}>{Math.round(value)}%</span>
        </div>
      </div>
      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-center leading-tight">
        {label}
      </label>
    </div>
  );
};

const LedgerView: FC<{ stats: HeroStats, showToast: (message: string, type?: 'success' | 'info') => void }> = ({ stats, showToast }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);

  const trajectoryData = [
    { name: 'Jan', essential: 10000, impulsive: 5000, total: 15000, high: null },
    { name: 'Feb', essential: 15000, impulsive: 5000, total: 20000, high: null },
    { name: 'Mar', essential: 15000, impulsive: 10000, total: 25000, high: null },
    { name: 'Apr', essential: 30000, impulsive: 5000, total: 35000, high: 35000 },
    { name: 'May', essential: 25000, impulsive: 5000, total: 30000, high: null },
    { name: 'Jun', essential: 45000, impulsive: 5000, total: 50000, high: null },
    { name: 'Jul', essential: 40000, impulsive: 5000, total: 45000, high: null },
    { name: 'Aug', essential: 60000, impulsive: 5000, total: 65000, high: null },
    { name: 'Sep', essential: 55000, impulsive: 5000, total: 60000, high: null },
    { name: 'Oct', essential: 70000, impulsive: 5000, total: 75000, high: null },
    { name: 'Nov', essential: 75000, impulsive: 5000, total: 80000, high: 80000 },
    { name: 'Dec', essential: 65000, impulsive: 5000, total: 70000, high: null },
    { name: 'Jan', essential: 85000, impulsive: 5000, total: 90000, high: null },
    { name: 'Feb', essential: 90000, impulsive: 5000, total: 95000, high: 95000 },
  ];

  const breakdownData = [
    { name: 'Shopping & Hardware', value: 49, color: '#137fec' },
    { name: 'Groceries & Essentials', value: 4, color: '#10b981' },
    { name: 'Dining & Food', value: 9, color: '#f59e0b' },
    { name: 'Entertainment & Subscriptions', value: 21, color: '#ef4444' },
    { name: 'Travel & Transport', value: 17, color: '#ec4899' },
  ];

  const [customCategories, setCustomCategories] = useState([
    { name: 'UPI Credits', value: 85, color: '#8b5cf6' },
    { name: 'Cash Deposits', value: 12, color: '#06b6d4' },
    { name: 'Bank Interest', value: 3, color: '#f43f5e' },
  ]);
  const [newCatName, setNewCatName] = useState('');
  const [newCatValue, setNewCatValue] = useState('');

  const handleAddCategory = () => {
    if (newCatName && newCatValue) {
      const val = parseInt(newCatValue);
      if (isNaN(val)) return;
      
      const colors = ['#8b5cf6', '#06b6d4', '#f43f5e', '#10b981', '#f59e0b', '#ec4899'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      setCustomCategories([...customCategories, { name: newCatName, value: val, color: randomColor }]);
      setNewCatName('');
      setNewCatValue('');
      showToast(`Custom category "${newCatName}" added to the ledger.`, 'success');
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setTimeout(() => {
        setIsUploading(false);
        setUploadedFiles(prev => [...prev, file.name]);
        showToast(`File "${file.name}" successfully uploaded to the ledger.`, 'success');
      }, 2000);
    }
  };

  return (
    <motion.div 
      key="ledger"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-10"
    >
      <div className="relative">
        <div className="absolute -left-10 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-500 to-transparent rounded-full opacity-50"></div>
        <h1 className="text-5xl font-black tracking-tighter mb-3 bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-500">Financial Ledger</h1>
        <p className="text-slate-400 max-w-2xl font-medium leading-relaxed">Detailed audit of your account balance, expenditure trajectory, and discretionary spending.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 p-8 rounded-2xl glass-panel shadow-3d-lg relative group">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black flex items-center gap-3">
              <BarChart3 className="size-5 text-primary" />
              Expenditure Trajectory
            </h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-primary" />
                <span className="text-[10px] font-bold uppercase text-slate-400">Essential</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-bold uppercase text-slate-400">Total</span>
              </div>
            </div>
          </div>
          
          <div className="h-72 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trajectoryData} margin={{ top: 20, right: 20, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  </linearGradient>
                  <linearGradient id="colorLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} dx={-10} tickFormatter={(val) => `${val / 1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, '']}
                />
                <Bar dataKey="essential" fill="url(#colorBar)" radius={[4, 4, 0, 0]} barSize={24} />
                <Line type="monotone" dataKey="total" stroke="url(#colorLine)" strokeWidth={4} dot={false} activeDot={{ r: 6, fill: '#10b981', stroke: '#fff' }} />
                <Line 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#10b981" 
                  strokeWidth={1} 
                  dot={(props: any) => {
                    const { cx, cy, payload } = props;
                    if (payload.high) {
                      return (
                        <g key={`dot-${payload.name}-${cx}`}>
                          <circle cx={cx} cy={cy} r={4} fill="#10b981" stroke="#fff" strokeWidth={2} />
                          <text x={cx} y={cy - 15} fill="#94a3b8" fontSize={10} textAnchor="middle" fontWeight="bold">
                            {payload.high / 1000}k
                          </text>
                        </g>
                      );
                    }
                    return <circle key={`dot-${payload.name}-${cx}`} cx={cx} cy={cy} r={2} fill="#10b981" />;
                  }} 
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-1 p-8 rounded-2xl glass-panel shadow-3d-lg relative overflow-hidden flex flex-col justify-between">
          <h3 className="text-xl font-black mb-8 flex items-center gap-3">
            <Wallet className="size-5 text-primary" />
            Breakdown
          </h3>
          
          <div className="relative size-48 mx-auto mb-8">
            <svg className="size-full -rotate-90" viewBox="0 0 100 100">
              {breakdownData.reduce((acc, item, i) => {
                const prevSum = breakdownData.slice(0, i).reduce((sum, d) => sum + d.value, 0);
                const strokeDasharray = `${item.value} ${100 - item.value}`;
                const strokeDashoffset = -prevSum;
                
                acc.push(
                  <motion.circle
                    key={i}
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke={item.color}
                    strokeWidth="12"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.5, delay: 0.5 }}
                    className="hover:stroke-[14] transition-all cursor-pointer"
                  />
                );
                return acc;
              }, [] as any[])}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-black text-white">₹{stats.gold.toLocaleString()}</span>
              <span className="text-[9px] font-bold uppercase text-slate-500 mt-1">Total Balance</span>
            </div>
          </div>

          <div className="space-y-3">
            {breakdownData.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-medium text-slate-300">{item.name}</span>
                </div>
                <span className="text-xs font-black text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1 p-8 rounded-2xl glass-panel shadow-3d-lg relative overflow-hidden">
          <h3 className="text-xl font-black mb-8 flex items-center gap-3">
            <Tag className="size-5 text-primary" />
            Income Sources
          </h3>

          <div className="space-y-6">
            <div className="space-y-3">
              {customCategories.map((item, i) => (
                <div key={i} className="group">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{item.name}</span>
                    <span className="text-xs font-black text-white">{item.value}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-white/10 space-y-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Define New Domain</p>
              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="text" 
                  placeholder="Name" 
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-primary/50 transition-colors"
                />
                <input 
                  type="number" 
                  placeholder="%" 
                  value={newCatValue}
                  onChange={(e) => setNewCatValue(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-primary/50 transition-colors"
                />
              </div>
              <button 
                onClick={handleAddCategory}
                className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest transition-all active:scale-95"
              >
                Add Category
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 p-8 rounded-2xl glass-panel shadow-3d-lg border-dashed border-2 border-white/10 hover:border-primary/40 transition-all">
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <div className={`size-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary transition-all ${isUploading ? 'animate-bounce' : ''}`}>
              <Mail className="size-8" />
            </div>
            <div>
              <h4 className="text-xl font-black text-white">Upload Bank Statements</h4>
              <p className="text-sm text-slate-500 font-medium">Upload your PDF transaction statements to update your financial history.</p>
            </div>
            
            <label className="relative cursor-pointer group">
              <input 
                type="file" 
                accept=".pdf" 
                className="hidden" 
                onChange={handleFileUpload}
                disabled={isUploading}
              />
              <div className="px-8 py-3 rounded-xl bg-primary hover:bg-blue-600 text-white font-black text-sm shadow-xl shadow-primary/20 transition-all active:scale-95 flex items-center gap-2">
                {isUploading ? 'Uploading...' : 'Select PDF (.pdf)'}
              </div>
            </label>

            {uploadedFiles.length > 0 && (
              <div className="w-full max-w-md mt-6 space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 text-left">Recent Uploads</p>
                {uploadedFiles.map((name, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-3">
                      <Mail className="size-4 text-primary" />
                      <span className="text-xs font-medium text-slate-200">{name}</span>
                    </div>
                    <span className="text-[10px] font-black text-emerald-500 uppercase">Archived</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const XPView: FC<{ stats: HeroStats }> = ({ stats }) => {
  return (
    <motion.div 
      key="xp"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-10"
    >
      <div className="relative">
        <div className="absolute -left-10 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-transparent rounded-full opacity-50"></div>
        <h1 className="text-5xl font-black tracking-tighter mb-3 bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-500">Experience Log</h1>
        <p className="text-slate-400 max-w-2xl font-medium leading-relaxed">A detailed history of your growth, achievements, and the path to your current level.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-1 p-8 rounded-2xl glass-panel shadow-3d-lg flex flex-col items-center justify-center text-center gap-4">
          <div className="size-32 rounded-full border-4 border-primary/30 flex items-center justify-center bg-primary/10 shadow-[0_0_30px_rgba(19,127,236,0.2)]">
            <span className="text-6xl font-black text-white">{stats.level}</span>
          </div>
          <div>
            <h3 className="text-2xl font-black text-white mb-1">Current Level</h3>
            <p className="text-slate-400 font-medium">{stats.xp.toLocaleString()} / {stats.maxXp.toLocaleString()} XP to next level</p>
          </div>
          <div className="w-full mt-6">
            <div className="flex justify-between text-xs font-black uppercase tracking-wider mb-3">
              <span className="text-primary">Level {stats.level}</span>
              <span className="text-white">{Math.round((stats.xp / stats.maxXp) * 100)}%</span>
              <span className="text-blue-400">Level {stats.level + 1}</span>
            </div>
            <div className="w-full h-8 bg-[#0f172a]/80 rounded-full overflow-hidden ring-2 ring-white/5 relative shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(stats.xp / stats.maxXp) * 100}%` }}
                transition={{ duration: 1.5, ease: "easeOut", type: "spring", bounce: 0.2 }}
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary via-blue-500 to-indigo-400 rounded-full shadow-[0_0_20px_rgba(59,130,246,0.6)] flex items-center justify-end pr-3"
              >
                <div className="w-full h-full absolute inset-0 bg-gradient-to-b from-white/20 to-transparent"></div>
                <Zap className="size-4 text-white drop-shadow-md relative z-10" />
              </motion.div>
            </div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-4 text-center">
              {(stats.maxXp - stats.xp).toLocaleString()} XP remaining
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 p-8 rounded-2xl glass-panel shadow-3d-lg">
          <h3 className="text-xl font-black flex items-center gap-3 mb-8">
            <TrendingUp className="size-5 text-primary" />
            Recent Activity
          </h3>
          <div className="space-y-6">
            {stats.xpHistory?.map((entry, i) => (
              <motion.div 
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors ring-1 ring-white/5"
              >
                <div className={`p-3 rounded-lg ${
                  entry.type === 'quest' ? 'bg-blue-500/20 text-blue-400' :
                  entry.type === 'habit' ? 'bg-emerald-500/20 text-emerald-400' :
                  entry.type === 'achievement' ? 'bg-amber-500/20 text-amber-400' :
                  'bg-purple-500/20 text-purple-400'
                }`}>
                  {entry.type === 'quest' && <Swords className="size-5" />}
                  {entry.type === 'habit' && <Leaf className="size-5" />}
                  {entry.type === 'achievement' && <Trophy className="size-5" />}
                  {entry.type === 'level_up' && <Zap className="size-5" />}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-200">{entry.reason}</h4>
                  <p className="text-xs text-slate-500 mt-1">{new Date(entry.date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
                <div className="text-right">
                  <span className={`font-black ${entry.amount > 0 ? 'text-emerald-400' : 'text-purple-400'}`}>
                    {entry.amount > 0 ? `+${entry.amount} XP` : 'Level Up!'}
                  </span>
                </div>
              </motion.div>
            ))}
            {(!stats.xpHistory || stats.xpHistory.length === 0) && (
              <div className="text-center p-8 text-slate-500 italic">No recent XP activity found.</div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const SidebarItem: FC<{ 
  icon: any, 
  label: string, 
  active?: boolean, 
  isExpanded?: boolean,
  onClick?: () => void 
}> = ({ 
  icon: Icon, 
  label, 
  active = false, 
  isExpanded = true,
  onClick 
}) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center ${isExpanded ? 'gap-3 px-4' : 'justify-center px-0'} py-3.5 rounded-xl transition-all duration-300 group ${
      active 
        ? 'bg-gradient-to-r from-primary to-blue-600 text-white font-bold shadow-lg shadow-primary/25 ring-1 ring-white/10' 
        : 'text-slate-400 hover:text-white hover:bg-white/5 font-medium'
    }`}
    title={!isExpanded ? label : undefined}
  >
    <Icon className={`size-5 flex-shrink-0 ${!active && 'group-hover:scale-110 transition-transform'}`} />
    <AnimatePresence mode="wait">
      {isExpanded && (
        <motion.span 
          key="sidebar-item-label"
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: 'auto' }}
          exit={{ opacity: 0, width: 0 }}
          transition={{ duration: 0.2 }}
          className="text-sm whitespace-nowrap overflow-hidden"
        >
          {label}
        </motion.span>
      )}
    </AnimatePresence>
  </button>
);

const QuestCard: FC<{ 
  quest: Quest,
  onAction: (id: string, action: string) => void 
}> = ({ 
  quest,
  onAction
}) => {
  const { title, type, status, icon: Icon, progress, location, reward } = quest;
  const active = status === 'In Progress';
  const uninitiated = status === 'Available';
  const suspended = status === 'Suspended';
  const completed = status === 'Completed';

  if (completed) return null;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4, translateZ: 10 }}
      className={`p-6 rounded-2xl glass-panel transition-all cursor-pointer group relative ${
        active ? 'border-primary/40 bg-primary/5 shadow-3d-md' : 'border-white/10 hover:bg-white/[0.04] shadow-3d-sm'
      } ${suspended ? 'opacity-50 grayscale hover:grayscale-0 cursor-not-allowed' : ''}`}
    >
      <div className="flex justify-between items-start mb-5">
        <div className="flex gap-5">
          <div className={`size-14 rounded-2xl flex items-center justify-center shadow-inner ring-1 ring-white/20 ${
            active ? 'bg-gradient-to-br from-primary to-blue-600 text-white' : 
            uninitiated ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
            'bg-slate-500/10 text-slate-500 border border-white/5'
          }`}>
            <Icon className="size-7" />
          </div>
          <div>
            <h4 className={`font-black text-lg tracking-tight ${active ? 'text-primary' : 'text-white group-hover:text-emerald-400 transition-colors'}`}>
              {title}
            </h4>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">{type}</p>
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          {status && (
            <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border shadow-lg ${
              status === 'In Progress' ? 'text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-amber-500/5' : 
              status === 'Available' ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/5' :
              'text-slate-500 bg-slate-500/10 border-slate-500/20'
            }`}>
              {status}
            </span>
          )}
          
          {active && (
            <button 
              onClick={() => onAction(quest.id, 'complete')}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase tracking-widest border border-white/20 transition-all active:scale-95 flex items-center gap-2"
            >
              <CheckCircle2 className="size-3.5" />
              Mark Complete
            </button>
          )}
          
          {uninitiated && (
            <button 
              onClick={() => onAction(quest.id, 'initiate')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-b from-emerald-600 to-emerald-800 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-900/40 ring-1 ring-white/10 transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
            >
              <Play className="size-3.5 fill-current" />
              Initiate Quest
            </button>
          )}
        </div>
      </div>

      {!suspended && (
        <div className="pl-1 relative">
          <div className="flex items-center gap-6 text-xs text-slate-400 font-medium mb-4">
            {location && <span className="flex items-center gap-1.5"><MapPin className="size-4 text-slate-500" /> {location}</span>}
            {reward && <span className="flex items-center gap-1.5"><Coins className="size-4 text-amber-500" /> {reward}</span>}
            {quest.id === 'q2' && uninitiated && <div className="flex items-center gap-4 text-emerald-400/80 font-bold italic bg-emerald-500/5 py-2 px-3 rounded-lg border border-emerald-500/10 inline-flex">Collect 5 rare herbs (3/5 completed)</div>}
          </div>
          
          {progress !== undefined && (
            <div className="w-full h-2.5 bg-black/20 rounded-full p-[1px] shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1.5, delay: 0.5 }}
                className="bg-gradient-to-r from-primary to-blue-400 h-full rounded-full shadow-[0_0_12px_rgba(19,127,236,0.3)]"
              />
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

const ARCHETYPES = [
  {
    id: 'impulsive',
    name: 'Impulsive Temporal Discounter',
    description: 'You live for the present. Every purchase is an emotional response — your wallet reflects avoidance rather than intention.'
  },
  {
    id: 'burnout',
    name: 'High Achiever Burnout Risk',
    description: 'High discipline, zero rest. You invest in everything except yourself. The system is dangerously close to overload.'
  },
  {
    id: 'wanderer',
    name: 'Distracted Wanderer',
    description: 'You leak money through subscriptions you forgot exist. No dominant pattern — money goes everywhere and nowhere.'
  },
  {
    id: 'stoic',
    name: 'Guarded Stoic',
    description: 'You trust no one with your money. Bills are paid, transfers are minimal. Protection has become a prison.'
  },
  {
    id: 'sprinter',
    name: 'Creative Sprinter',
    description: 'You live in extremes. In creative highs you spend freely. In lows you go silent. Feast or famine, nothing in between.'
  },
  {
    id: 'perfectionist',
    name: 'Fragile Perfectionist',
    description: 'You research everything obsessively but act on nothing. The fear of a bad decision has become the worst decision of all.'
  }
];

const ArchetypeQuiz: FC<{ 
  onComplete: (archetypeId: string) => void,
  onCancel: () => void
}> = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState(0);
  
  const questions = [
    {
      question: "When you see something you want but don't need, what do you do?",
      options: [
        { text: "Buy it immediately. Life is short.", archetype: "impulsive" },
        { text: "Research it for 3 weeks and then don't buy it.", archetype: "perfectionist" },
        { text: "I don't even know, I just have 15 subscriptions I forgot about.", archetype: "wanderer" },
        { text: "I never buy anything I don't strictly need.", archetype: "stoic" }
      ]
    },
    {
      question: "How do you feel about your savings?",
      options: [
        { text: "What savings?", archetype: "impulsive" },
        { text: "It's growing, but I feel guilty spending any of it.", archetype: "stoic" },
        { text: "I save intensely, but I'm burning out.", archetype: "burnout" },
        { text: "I save when I'm feeling inspired, and spend when I'm not.", archetype: "sprinter" }
      ]
    },
    {
      question: "Describe your financial tracking:",
      options: [
        { text: "I have a spreadsheet with 14 tabs that I check daily.", archetype: "perfectionist" },
        { text: "I check my balance when my card gets declined.", archetype: "wanderer" },
        { text: "I track everything to maximize my productivity.", archetype: "burnout" },
        { text: "I track in bursts when I feel motivated.", archetype: "sprinter" }
      ]
    }
  ];

  const [answers, setAnswers] = useState<string[]>([]);

  const handleAnswer = (archetype: string) => {
    const newAnswers = [...answers, archetype];
    setAnswers(newAnswers);
    
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      // Calculate result (most frequent archetype)
      const counts = newAnswers.reduce((acc, val) => {
        acc[val] = (acc[val] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const result = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
      onComplete(result);
    }
  };

  return (
    <motion.div 
      key="archetype-quiz"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto space-y-8"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-amber-400 to-amber-600">
          Discover Your Archetype
        </h2>
        <button 
          onClick={onCancel}
          className="p-2 rounded-full hover:bg-white/10 text-slate-400 transition-colors"
        >
          <X className="size-6" />
        </button>
      </div>

      <div className="p-8 rounded-2xl glass-panel shadow-3d-lg ring-1 ring-white/5 relative overflow-hidden">
        <div className="mb-8">
          <div className="flex justify-between text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">
            <span>Question {step + 1} of {questions.length}</span>
            <span>{Math.round(((step + 1) / questions.length) * 100)}%</span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-amber-500 rounded-full"
              initial={{ width: `${(step / questions.length) * 100}%` }}
              animate={{ width: `${((step + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <h3 className="text-xl font-medium text-white mb-8 leading-relaxed">
          {questions[step].question}
        </h3>

        <div className="space-y-4">
          {questions[step].options.map((option, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(option.archetype)}
              className="w-full text-left p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-amber-500/30 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="size-6 rounded-full border border-white/10 flex items-center justify-center group-hover:border-amber-500 transition-colors">
                  <div className="size-2 rounded-full bg-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
                  {option.text}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentView, setCurrentView] = useState<View>('profile');
  const [currentArchetype, setCurrentArchetype] = useState<string>('impulsive');
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'info' } | null>(null);
  
  // Hero State
  const [stats, setStats] = useState<HeroStats>({
    health: 85,
    growth: 92,
    productivity: 68,
    social: 45,
    focus: 77,
    charisma: 82,
    wealth: 65,
    confidence: 88,
    level: 42,
    xp: 12450,
    maxXp: 15000,
    gold: 16265.37,
    archetype: "The Visionary Architect",
    description: "A strategic mastermind focused on building sustainable systems and high-impact growth trajectories. Known for balancing technical precision with creative intuition.",
    evidence: ["Completed Q1 2024 Roadmap", "Optimized Ledger System", "Secured Ironhold Alliance"],
    rpg: {
      class: "Paladin",
      subclass: "Oath of Innovation",
      alignment: "Lawful Creative",
      str: 14,
      dex: 12,
      int: 18,
      wis: 16,
      cha: 15
    },
    boss_quest: {
      title: "The Great Financial Rebalancing",
      description: "Audit and optimize the entire Ironhold treasury before the next fiscal eclipse.",
      reward: "Legendary Ledger Artifact",
      difficulty: "Epic"
    },
    debuffs: ["Caffeine Crash", "Sleep Deprivation"],
    achievements: [
      { title: "First Million", icon: Coins, date: "2024-01-15" },
      { title: "System Architect", icon: Shield, date: "2024-02-10" },
      { title: "Master of Focus", icon: Brain, date: "2024-03-01" }
    ],
    total_transactions: 1248,
    categories_breakdown: {
      "Hardware": 45,
      "Software": 25,
      "Logistics": 15,
      "Research": 10,
      "Misc": 5
    },
    xpHistory: [
      { id: 'xp1', reason: 'Completed "The Shadow in the Well"', amount: 500, date: '2024-03-12T10:30:00Z', type: 'quest' },
      { id: 'xp2', reason: 'Good Financial Habit: Saved 20% of income', amount: 150, date: '2024-03-11T14:00:00Z', type: 'habit' },
      { id: 'xp3', reason: 'Leveled up to Level 42!', amount: 0, date: '2024-03-10T09:15:00Z', type: 'level_up' },
      { id: 'xp4', reason: 'Achievement Unlocked: Master of Focus', amount: 1000, date: '2024-03-01T16:45:00Z', type: 'achievement' },
      { id: 'xp5', reason: 'Completed "Ironhold Defense"', amount: 800, date: '2024-02-28T11:20:00Z', type: 'quest' },
      { id: 'xp6', reason: 'Daily Login Streak: 7 Days', amount: 50, date: '2024-02-28T08:00:00Z', type: 'habit' },
    ]
  });

  const [quests, setQuests] = useState<Quest[]>([
    {
      id: 'q1',
      title: "The Shadow in the Well",
      type: "Main Narrative • Chapter IV",
      status: 'In Progress',
      icon: Swords,
      progress: 65,
      location: "Whisperwind Valley",
      reward: "2,500 Gold"
    },
    {
      id: 'q2',
      title: "Botanist's Request",
      type: "Secondary Questline",
      status: 'Available',
      icon: Leaf,
      reward: "500 Gold"
    },
    {
      id: 'q3',
      title: "Delivery to Ironhold",
      type: "Status: Suspended - Return to Hub",
      status: 'Suspended',
      icon: Mail
    }
  ]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const handleQuestAction = useCallback((id: string, action: string) => {
    if (action === 'initiate') {
      setQuests(prev => prev.map(q => q.id === id ? { ...q, status: 'In Progress', progress: 0 } : q));
      showToast(`Quest "${quests.find(q => q.id === id)?.title}" initiated!`, 'info');
    } else if (action === 'complete') {
      const quest = quests.find(q => q.id === id);
      setQuests(prev => prev.map(q => q.id === id ? { ...q, status: 'Completed' } : q));
      
      // Gain rewards
      const xpGain = 1200;
      const goldGain = parseInt(quest?.reward?.replace(/[^0-9]/g, '') || '0');
      
      if (stats.xp + xpGain >= stats.maxXp) {
        showToast(`LEVEL UP! You are now Level ${stats.level + 1}!`, 'success');
      } else {
        showToast(`Quest Completed! +${xpGain} XP, +${goldGain} Gold`, 'success');
      }

      setStats(prev => {
        let newXp = prev.xp + xpGain;
        let newLevel = prev.level;
        if (newXp >= prev.maxXp) {
          newXp -= prev.maxXp;
          newLevel += 1;
        }
        return {
          ...prev,
          xp: newXp,
          level: newLevel,
          gold: prev.gold + goldGain,
          growth: Math.min(100, prev.growth + 2)
        };
      });
    }
  }, [quests, stats, showToast]);

  const handleAscend = () => {
    setStats(prev => ({
      ...prev,
      health: Math.min(100, prev.health + 5),
      focus: Math.min(100, prev.focus + 5),
      confidence: Math.min(100, prev.confidence + 5)
    }));
    showToast("Skills Ascended! Health, Focus, and Confidence increased.", 'success');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Toast Notifications */}
      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarExpanded ? 288 : 96 }} // 288px = w-72, 96px = w-24
        className="flex-shrink-0 border-r border-white/5 bg-white/5 backdrop-blur-xl flex flex-col z-20 shadow-2xl relative overflow-hidden"
      >
        <div 
          className={`p-8 flex items-center ${isSidebarExpanded ? 'gap-4' : 'justify-center'} cursor-pointer`}
          onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
        >
          <div className="size-12 rounded-2xl bg-gradient-to-br from-primary to-blue-700 flex items-center justify-center text-white shadow-lg shadow-primary/20 ring-1 ring-white/20 flex-shrink-0">
            <Shield className="size-7" />
          </div>
          <AnimatePresence mode="wait">
            {isSidebarExpanded && (
              <motion.div 
                key="hero-hub-title"
                initial={{ opacity: 0, x: -10, width: 0 }}
                animate={{ opacity: 1, x: 0, width: 'auto' }}
                exit={{ opacity: 0, x: -10, width: 0 }}
                transition={{ duration: 0.2 }}
                className="whitespace-nowrap overflow-hidden"
              >
                <h1 className="text-xl font-black leading-tight tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Hero Hub</h1>
                <p className="text-[10px] uppercase tracking-widest text-primary font-bold opacity-80">System v2.4.0</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className={`px-6 py-2 ${!isSidebarExpanded && 'px-4'}`}>
          <div 
            onClick={() => {
              if (!isSidebarExpanded) setIsSidebarExpanded(true);
            }}
            className={`flex items-center ${isSidebarExpanded ? 'gap-4 p-4' : 'justify-center p-2'} rounded-2xl glass-panel shadow-3d-md mb-8 ring-1 ring-white/5 cursor-pointer transition-all duration-300`}
          >
            <div className="size-12 rounded-xl bg-primary/20 p-0.5 shadow-inner overflow-hidden flex-shrink-0">
              <img 
                alt="Warrior Profile" 
                className="w-full h-full object-cover rounded-lg shadow-md" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDdTxNFrbMOK_uavfqjp5Sc2MLJBFxrEf-NrmHy0zp09T9x_ImHYGavg8Y6ylxmfQfJc_wkJiU20ApBqzIacI7RtkPZLU9POQH6GyWmxFGMi1ZXn6VOY-9MqF3b1PoqaEwO3WTE_ygMDBwfArG5TfnPXJMiqCn5IJOgSu6pJ-A8UpEw-BnyG4fnY1tt3sslpUJpTtPEJieUkX6dcxYsB92SjdTfc3yxIToNsZVBoKpnVAPFKinMUY8ydLv47sMBbPVIou1vVtW9dCSH"
                referrerPolicy="no-referrer"
              />
            </div>
            <AnimatePresence mode="wait">
              {isSidebarExpanded && (
                <motion.div 
                  key="user-profile-info"
                  initial={{ opacity: 0, x: -10, width: 0 }}
                  animate={{ opacity: 1, x: 0, width: 'auto' }}
                  exit={{ opacity: 0, x: -10, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="whitespace-nowrap overflow-hidden"
                >
                  <p className="text-sm font-black tracking-tight">Aurelius Thorne</p>
                  <p className="text-[11px] text-primary font-bold uppercase tracking-wider">Legendary Paladin</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <nav className="space-y-2">
            <SidebarItem 
              icon={User} 
              label="Profile" 
              active={currentView === 'profile'} 
              isExpanded={isSidebarExpanded} 
              onClick={() => {
                setCurrentView('profile');
                if (!isSidebarExpanded) setIsSidebarExpanded(true);
              }} 
            />
            <SidebarItem 
              icon={BarChart3} 
              label="Analytics" 
              active={currentView === 'analytics'} 
              isExpanded={isSidebarExpanded} 
              onClick={() => {
                setCurrentView('analytics');
                if (!isSidebarExpanded) setIsSidebarExpanded(true);
              }} 
            />
            <SidebarItem 
              icon={Wallet} 
              label="Financial Ledger" 
              active={currentView === 'ledger'} 
              isExpanded={isSidebarExpanded} 
              onClick={() => {
                setCurrentView('ledger');
                if (!isSidebarExpanded) setIsSidebarExpanded(true);
              }} 
            />
            <SidebarItem 
              icon={TrendingUp} 
              label="Experience Log" 
              active={currentView === 'xp'} 
              isExpanded={isSidebarExpanded} 
              onClick={() => {
                setCurrentView('xp');
                if (!isSidebarExpanded) setIsSidebarExpanded(true);
              }} 
            />
          </nav>
        </div>

        <div className={`mt-auto p-6 border-t border-white/5 ${!isSidebarExpanded && 'px-4'}`}>
          <div 
            onClick={() => {
              if (!isSidebarExpanded) setIsSidebarExpanded(true);
            }}
            className={`flex items-center ${isSidebarExpanded ? 'gap-3 px-4' : 'justify-center px-0'} py-3 rounded-xl hover:bg-white/5 text-slate-500 hover:text-primary cursor-pointer transition-all group`}
          >
            <Settings className="size-5 flex-shrink-0 group-hover:rotate-45 transition-transform duration-500" />
            <AnimatePresence mode="wait">
              {isSidebarExpanded && (
                <motion.span 
                  key="settings-label"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-sm font-bold whitespace-nowrap overflow-hidden"
                >
                  Settings
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto bg-transparent">
        {/* Top Header */}
        <header className="h-20 flex items-center justify-between px-10 border-b border-white/5 sticky top-0 bg-background-dark/40 backdrop-blur-xl z-30">
          <div className="flex items-center gap-3">
            <div className="size-8 rounded-lg glass-panel flex items-center justify-center shadow-3d-sm">
              <LayoutDashboard className="size-4 text-primary" />
            </div>
            <h2 className="font-black text-lg tracking-tight">Dashboard</h2>
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={() => setCurrentView('xp')}
              className="flex items-center glass-panel rounded-xl p-1 shadow-3d-md ring-1 ring-white/5 hover:bg-white/5 transition-colors cursor-pointer active:scale-95"
            >
              <motion.div 
                key={stats.level}
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="px-5 py-2 rounded-lg bg-gradient-to-b from-primary to-blue-700 text-white text-[11px] font-black uppercase tracking-wider shadow-lg shadow-primary/20 ring-1 ring-white/20"
              >
                Level {stats.level}
              </motion.div>
              <div className="px-5 text-xs font-bold text-slate-400">
                <span className="text-slate-100">{stats.xp.toLocaleString()}</span> <span className="text-slate-500">/ {stats.maxXp.toLocaleString()} XP</span>
              </div>
            </button>

            <button className="size-11 rounded-xl glass-panel flex items-center justify-center text-slate-400 hover:text-white relative shadow-3d-md ring-1 ring-white/10 transition-all active:scale-95">
              <Bell className="size-5" />
              <span className="absolute top-3 right-3 size-2.5 bg-red-500 rounded-full border-2 border-[#1a212c] shadow-[0_0_8px_rgba(239,68,68,0.5)]"></span>
            </button>
          </div>
        </header>

        <div className="p-10 max-w-7xl mx-auto w-full space-y-10">
          <AnimatePresence mode="wait">
            {currentView === 'profile' ? (
              <motion.div 
                key="profile"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-10"
              >
                {/* Hero Overview Title */}
                <div className="relative">
                  <div className="absolute -left-10 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-transparent rounded-full opacity-50"></div>
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                      <h1 className="text-5xl font-black tracking-tighter mb-3 bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-500">Hero Overview</h1>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest">
                          {stats.archetype}
                        </span>
                        {stats.debuffs.map((debuff, i) => (
                          <span key={i} className="px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                            <Skull className="size-3" />
                            {debuff}
                          </span>
                        ))}
                      </div>
                      <p className="text-slate-400 max-w-2xl font-medium leading-relaxed italic border-l-2 border-white/5 pl-4">
                        "{stats.description}"
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Total Transactions</p>
                      <p className="text-3xl font-black text-white tracking-tighter">{stats.total_transactions.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  {/* Left Column: Enhanced Stats & RPG */}
                  <div className="lg:col-span-1 space-y-8">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-8 rounded-2xl glass-panel shadow-3d-lg relative overflow-hidden group"
                    >
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>
                      <h3 className="text-xl font-black mb-8 flex items-center gap-3">
                        <BarChart3 className="size-5 text-primary" />
                        Personal Metrics
                      </h3>

                      {/* Stats Grid with Circular Indicators */}
                      <div className="grid grid-cols-2 gap-y-8 gap-x-4">
                        {isLoaded && (
                          <>
                            <CircularProgress value={stats.health} color="#ef4444" label="Physical Wellness" delay={0.2} />
                            <CircularProgress value={stats.growth} color="#10b981" label="Skill Development" delay={0.4} />
                            <CircularProgress value={stats.productivity} color="#f97316" label="Efficiency Score" delay={0.6} />
                            <CircularProgress value={stats.social} color="#ec4899" label="Social Engagement" delay={0.8} />
                            <CircularProgress value={stats.focus} color="#06b6d4" label="Mental Focus" delay={1.0} />
                            <CircularProgress value={stats.charisma} color="#8b5cf6" label="Charisma" delay={1.2} />
                            <CircularProgress value={stats.wealth} color="#eab308" label="Wealth Management" delay={1.4} />
                            <CircularProgress value={stats.confidence} color="#3b82f6" label="Confidence" delay={1.6} />
                          </>
                        )}
                      </div>
                    </motion.div>

                    {/* RPG Attributes */}
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 }}
                      className="p-8 rounded-2xl glass-panel shadow-3d-lg relative group"
                    >
                      <h3 className="text-xl font-black mb-6 flex items-center gap-3">
                        <Shield className="size-5 text-primary" />
                        RPG Attributes
                      </h3>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Class</span>
                          <span className="text-sm font-black text-white">{stats.rpg.class}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Subclass</span>
                          <span className="text-sm font-black text-primary">{stats.rpg.subclass}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { label: 'STR', val: stats.rpg.str, color: 'text-red-400' },
                            { label: 'DEX', val: stats.rpg.dex, color: 'text-emerald-400' },
                            { label: 'INT', val: stats.rpg.int, color: 'text-blue-400' },
                            { label: 'WIS', val: stats.rpg.wis, color: 'text-purple-400' },
                            { label: 'CHA', val: stats.rpg.cha, color: 'text-pink-400' },
                            { label: 'ALN', val: stats.rpg.alignment.split(' ')[0], color: 'text-slate-400' }
                          ].map((attr, i) => (
                            <div key={i} className="flex flex-col items-center p-2 rounded-xl bg-white/5 border border-white/5">
                              <span className="text-[9px] font-black text-slate-500 uppercase">{attr.label}</span>
                              <span className={`text-sm font-black ${attr.color}`}>{attr.val}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>

                    {/* Categories Breakdown */}
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 }}
                      className="p-8 rounded-2xl glass-panel shadow-3d-lg relative group"
                    >
                      <h3 className="text-xl font-black mb-6 flex items-center gap-3">
                        <TrendingUp className="size-5 text-primary" />
                        Domain Breakdown
                      </h3>
                      <div className="space-y-4">
                        {Object.entries(stats.categories_breakdown).map(([cat, val], i) => (
                          <div key={i} className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                              <span className="text-slate-400">{cat}</span>
                              <span className="text-white">{val}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${val}%` }}
                                transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                                className="h-full bg-primary rounded-full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </div>

                  {/* Right Column: Quests & Achievements */}
                  <div className="lg:col-span-2 space-y-8">
                    {/* Archetypes Panel */}
                    <div className="p-8 rounded-2xl glass-panel shadow-3d-lg ring-1 ring-white/5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[80px] rounded-full -mr-16 -mt-16"></div>
                      <div className="flex items-start justify-between mb-6">
                        <div>
                          <h3 className="text-xl font-black flex items-center gap-3 mb-2">
                            <Brain className="size-5 text-amber-500" />
                            Financial Archetype
                          </h3>
                          <p className="text-sm text-slate-400">Discover your dominant spending personality.</p>
                        </div>
                        <button 
                          onClick={() => setCurrentView('archetype-quiz')}
                          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-wider transition-colors border border-white/10"
                        >
                          Find Archetype
                        </button>
                      </div>
                      
                      {(() => {
                        const archetype = ARCHETYPES.find(a => a.id === currentArchetype) || ARCHETYPES[0];
                        return (
                          <div className="bg-white/5 rounded-xl p-6 border border-white/5">
                            <h4 className="text-lg font-black text-amber-400 mb-2">{archetype.name}</h4>
                            <p className="text-sm text-slate-300 leading-relaxed">{archetype.description}</p>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="p-8 rounded-2xl glass-panel shadow-3d-lg ring-1 ring-white/5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[80px] rounded-full -mr-16 -mt-16"></div>
                      <div className="flex items-center justify-between mb-10">
                        <h3 className="text-xl font-black flex items-center gap-3">
                          <Swords className="size-5 text-primary" />
                          Active Objectives
                        </h3>
                        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 ring-1 ring-white/10 shadow-3d-sm">
                          <span className="size-2 bg-primary rounded-full animate-pulse"></span>
                          <span className="text-xs font-black uppercase tracking-wider text-slate-300">
                            {quests.filter(q => q.status !== 'Completed').length} Active
                          </span>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <AnimatePresence mode="popLayout">
                          {quests.map(quest => (
                            <QuestCard 
                              key={quest.id}
                              quest={quest}
                              onAction={handleQuestAction}
                            />
                          ))}
                        </AnimatePresence>

                        {/* Add Quest Button */}
                        <motion.button 
                          whileHover={{ y: -4, translateZ: 10 }}
                          className="w-full py-6 border-2 border-dashed border-white/10 rounded-2xl text-slate-500 hover:text-primary hover:border-primary/40 hover:bg-primary/5 transition-all duration-300 group flex items-center justify-center gap-3"
                        >
                          <PlusCircle className="size-6 group-hover:rotate-90 transition-transform" />
                          <span className="text-sm font-black uppercase tracking-widest">Add New Objective</span>
                        </motion.button>
                      </div>
                    </div>

                    {/* Boss Quest Highlight */}
                    {stats.boss_quest && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-8 rounded-2xl bg-gradient-to-br from-red-900/20 to-primary/20 border-2 border-red-500/30 shadow-2xl relative overflow-hidden group"
                      >
                        <div className="absolute -right-10 -top-10 size-40 bg-red-500/10 blur-[60px] rounded-full group-hover:bg-red-500/20 transition-all duration-700"></div>
                        <div className="flex flex-col md:flex-row gap-8 items-center">
                          <div className="size-24 rounded-3xl bg-red-500/20 flex items-center justify-center text-red-500 border border-red-500/30 shadow-inner ring-4 ring-red-500/5">
                            <Skull className="size-12 animate-pulse" />
                          </div>
                          <div className="flex-1 text-center md:text-left">
                            <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                              <span className="px-3 py-1 rounded-full bg-red-500 text-white text-[9px] font-black uppercase tracking-widest">Boss Quest</span>
                              <span className="text-red-400 text-[10px] font-bold uppercase tracking-widest">{stats.boss_quest.difficulty} Difficulty</span>
                            </div>
                            <h3 className="text-3xl font-black text-white tracking-tighter mb-2">{stats.boss_quest.title}</h3>
                            <p className="text-slate-300 text-sm font-medium mb-4 max-w-xl">{stats.boss_quest.description}</p>
                            <div className="flex items-center justify-center md:justify-start gap-6">
                              <div className="flex items-center gap-2">
                                <Award className="size-4 text-amber-500" />
                                <span className="text-xs font-black text-amber-500 uppercase tracking-wider">{stats.boss_quest.reward}</span>
                              </div>
                              <button className="px-6 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-900/40 transition-all active:scale-95">
                                Engage Boss
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Achievements & Evidence */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-8 rounded-2xl glass-panel shadow-3d-lg"
                      >
                        <h3 className="text-xl font-black mb-8 flex items-center gap-3">
                          <Trophy className="size-5 text-amber-500" />
                          Achievements
                        </h3>
                        <div className="space-y-4">
                          {stats.achievements.map((ach, i) => (
                            <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10 group hover:bg-white/10 transition-all">
                              <div className="size-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform">
                                <ach.icon className="size-5" />
                              </div>
                              <div>
                                <p className="text-sm font-black text-white">{ach.title}</p>
                                <p className="text-[10px] text-slate-500 font-bold uppercase">{ach.date}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>

                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-8 rounded-2xl glass-panel shadow-3d-lg"
                      >
                        <h3 className="text-xl font-black mb-8 flex items-center gap-3">
                          <FileText className="size-5 text-primary" />
                          Evidence Log
                        </h3>
                        <div className="space-y-4">
                          {stats.evidence.map((item, i) => (
                            <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10 group hover:border-primary/30 transition-all">
                              <div className="mt-1 size-2 rounded-full bg-primary shadow-[0_0_8px_rgba(19,127,236,0.5)]" />
                              <p className="text-sm font-medium text-slate-300 leading-tight">{item}</p>
                            </div>
                          ))}
                          <button className="w-full py-3 rounded-xl border border-dashed border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-primary hover:border-primary/30 transition-all">
                            Submit New Evidence
                          </button>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : currentView === 'ledger' ? (
              <LedgerView stats={stats} showToast={showToast} />
            ) : currentView === 'xp' ? (
              <XPView stats={stats} />
            ) : currentView === 'analytics' ? (
              <motion.div 
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-10"
              >
                <div className="relative">
                  <div className="absolute -left-10 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-500 to-transparent rounded-full opacity-50"></div>
                  <h1 className="text-5xl font-black tracking-tighter mb-3 bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-500">Growth Analytics</h1>
                  <p className="text-slate-400 max-w-2xl font-medium leading-relaxed">Multidimensional analysis of your character progression, attribute distribution, and skill synergy.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <div className="p-8 rounded-2xl glass-panel shadow-3d-lg">
                    <h3 className="text-xl font-black mb-8 flex items-center gap-3">
                      <Shield className="size-5 text-primary" />
                      Attribute Distribution
                    </h3>
                    <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                          { subject: 'STR', A: stats.rpg.str, fullMark: 20 },
                          { subject: 'DEX', A: stats.rpg.dex, fullMark: 20 },
                          { subject: 'INT', A: stats.rpg.int, fullMark: 20 },
                          { subject: 'WIS', A: stats.rpg.wis, fullMark: 20 },
                          { subject: 'CHA', A: stats.rpg.cha, fullMark: 20 },
                        ]}>
                          <PolarGrid stroke="#ffffff10" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} />
                          <PolarRadiusAxis angle={30} domain={[0, 20]} tick={false} axisLine={false} />
                          <Radar
                            name="Attributes"
                            dataKey="A"
                            stroke="#137fec"
                            fill="#137fec"
                            fillOpacity={0.5}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="p-8 rounded-2xl glass-panel shadow-3d-lg">
                    <h3 className="text-xl font-black mb-8 flex items-center gap-3">
                      <Zap className="size-5 text-amber-500" />
                      Skill Synergy
                    </h3>
                    <div className="space-y-6">
                      {[
                        { name: 'Tactical Prowess', val: (stats.rpg.int + stats.rpg.str) / 2, desc: 'Efficiency in combat and strategic planning.' },
                        { name: 'Arcane Intuition', val: (stats.rpg.int + stats.rpg.wis) / 2, desc: 'Ability to perceive and manipulate complex systems.' },
                        { name: 'Diplomatic Grace', val: (stats.rpg.cha + stats.rpg.wis) / 2, desc: 'Influence and social engineering capabilities.' },
                      ].map((skill, i) => (
                        <div key={i} className="space-y-2">
                          <div className="flex justify-between items-end">
                            <div>
                              <p className="text-sm font-black text-white">{skill.name}</p>
                              <p className="text-[10px] text-slate-500 font-medium">{skill.desc}</p>
                            </div>
                            <span className="text-sm font-black text-primary">{Math.round((skill.val / 20) * 100)}%</span>
                          </div>
                          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${(skill.val / 20) * 100}%` }}
                              transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                              className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : currentView === 'archetype-quiz' ? (
              <ArchetypeQuiz 
                onComplete={(archetypeId) => {
                  setCurrentArchetype(archetypeId);
                  setCurrentView('profile');
                  showToast('Archetype discovered!', 'success');
                }}
                onCancel={() => setCurrentView('profile')}
              />
            ) : (
              <motion.div 
                key="analytics"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex items-center justify-center h-96"
              >
                  <div className="text-center">
                    <BarChart3 className="size-16 text-primary mx-auto mb-4 opacity-20" />
                    <h3 className="text-xl font-black text-slate-500">Analytics Unavailable</h3>
                    <p className="text-sm text-slate-600">Connect to the server to sync data.</p>
                  </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer Quick Actions */}
          <div className="flex flex-wrap gap-6 pt-8 border-t border-white/5">
            <button 
              onClick={handleAscend}
              className="bg-gradient-to-b from-primary to-blue-700 hover:scale-105 active:scale-95 text-white px-8 py-3.5 rounded-xl font-black text-sm shadow-xl shadow-primary/30 ring-1 ring-white/20 flex items-center gap-3 transition-all"
            >
              <Shield className="size-5" />
              Improve Skills
            </button>
            <button 
              onClick={() => setCurrentView('ledger')}
              className={`glass-panel hover:bg-white/10 hover:scale-105 active:scale-95 px-8 py-3.5 rounded-xl font-black text-sm flex items-center gap-3 transition-all shadow-3d-md ring-1 ring-white/10 ${currentView === 'ledger' ? 'text-primary border-primary/40' : 'text-slate-200'}`}
            >
              <Wallet className="size-5" />
              Financial Ledger
            </button>
            <button 
              onClick={() => setCurrentView('xp')}
              className={`glass-panel hover:bg-white/10 hover:scale-105 active:scale-95 px-8 py-3.5 rounded-xl font-black text-sm flex items-center gap-3 transition-all shadow-3d-md ring-1 ring-white/10 ${currentView === 'xp' ? 'text-primary border-primary/40' : 'text-slate-200'}`}
            >
              <TrendingUp className="size-5" />
              Experience Log
            </button>
            <button className="ml-auto glass-panel hover:bg-red-500/10 hover:scale-105 active:scale-95 text-red-500 border border-red-500/30 px-8 py-3.5 rounded-xl font-black text-sm flex items-center gap-3 transition-all shadow-lg shadow-red-500/5">
              <LogOut className="size-5" />
              Logout
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}