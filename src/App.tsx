/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  MapPin, 
  Star, 
  ShoppingBag, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  Users, 
  BarChart3, 
  Menu, 
  X,
  ArrowRight,
  Leaf,
  Droplets,
  Truck,
  ScanQrCode,
  Globe,
  Wallet
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { cn } from './lib/utils';
import { api } from './lib/api';
import { Product, Farmer } from './types';

// --- Components ---

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
      isScrolled ? "bg-white/80 backdrop-blur-lg border-b border-zinc-200" : "bg-transparent"
    )}>
      <div className="container-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-brand-emerald rounded-xl flex items-center justify-center text-white">
            <Leaf size={24} />
          </div>
          <span className="font-serif text-2xl font-bold tracking-tight">AgroDirect AI</span>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          {['Marketplace', 'Farmers', 'Impact', 'Technology'].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-medium text-zinc-600 hover:text-brand-emerald transition-colors">
              {item}
            </a>
          ))}
          <button className="btn-primary py-2 px-6 text-sm">Launch App</button>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-white border-b border-zinc-200 p-6 flex flex-col gap-4 md:hidden"
          >
            {['Marketplace', 'Farmers', 'Impact', 'Technology'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                onClick={() => setMobileMenuOpen(false)}
                className="text-lg font-medium text-zinc-600 hover:text-brand-emerald"
              >
                {item}
              </a>
            ))}
            <button className="btn-primary w-full">Launch App</button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = ({ farmers }: { farmers: Farmer[] }) => {
  const featuredFarmer = farmers.length > 0 ? farmers[0] : null;
  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-emerald/5 -skew-x-12 transform origin-top-right -z-10" />
      <motion.div 
        animate={{ 
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 10, repeat: Infinity }}
        className="absolute -top-24 -left-24 w-96 h-96 bg-brand-olive/10 rounded-full blur-3xl -z-10"
      />

      <div className="container-xl grid lg:grid-cols-2 gap-12 items-center section-padding">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-emerald/10 text-brand-emerald text-sm font-semibold mb-6">
            <Zap size={16} />
            AI-POWERED DIRECT AGRI-COMMERCE
          </div>
          <h1 className="text-6xl md:text-7xl font-bold leading-[1.1] mb-6">
            Fresh From Farms.<br />
            <span className="text-brand-emerald">Delivered Direct.</span>
          </h1>
          <p className="text-xl text-zinc-600 mb-10 max-w-lg leading-relaxed">
            Eliminating middlemen through AI demand prediction and blockchain traceability. 
            Empowering 50,000+ farmers to deliver fresh produce at fair prices.
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="#marketplace" className="btn-primary flex items-center gap-2">
              Browse Marketplace <ArrowRight size={20} />
            </a>
            <button className="btn-secondary">Join as Farmer</button>
          </div>

          <div className="mt-12 flex items-center gap-8 grayscale opacity-60">
            <div className="flex flex-col">
              <span className="text-2xl font-bold">4.9/5</span>
              <span className="text-xs uppercase tracking-wider font-semibold">User Rating</span>
            </div>
            <div className="w-px h-10 bg-zinc-300" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold">50k+</span>
              <span className="text-xs uppercase tracking-wider font-semibold">Farmers Onboarded</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative"
        >
          <div className="relative aspect-square rounded-[2rem] overflow-hidden shadow-2xl">
            <img 
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=1200&auto=format&fit=crop" 
              alt="Farmer with modern technology" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
              <div className="glass-card p-6 rounded-2xl w-full flex items-center justify-between translate-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-brand-emerald">
                    {featuredFarmer && <img src={featuredFarmer.image} alt="Farmer" className="w-full h-full object-cover" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{featuredFarmer?.name}</p>
                    <p className="text-xs text-zinc-500">Verified Organic Farmer</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-brand-amber text-sm font-bold">
                  <Star size={16} fill="currentColor" /> {featuredFarmer?.rating}
                </div>
              </div>
            </div>
          </div>
          
          {/* Decorative stats card */}
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-6 -right-6 glass-card p-4 rounded-xl hidden md:block"
          >
            <div className="flex items-center gap-3">
              <div className="bg-brand-emerald/10 p-2 rounded-lg text-brand-emerald">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500">Income Surge</p>
                <p className="text-lg font-bold text-brand-emerald">+32.4%</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

const ProblemSection = () => {
  const problems = [
    { icon: <Users size={24} />, title: "Broken Supply Chain", desc: "Multiple middlemen consume up to 60% of potential farmer profits." },
    { icon: <Droplets size={24} />, title: "Quality Loss", desc: "Produce loses nutritional value and freshness during long transit periods." },
    { icon: <BarChart3 size={24} />, title: "Static Pricing", desc: "Farmers are forced to sell at fixed, low prices regardless of market demand." },
  ];

  return (
    <section className="section-padding bg-zinc-900 text-white">
      <div className="container-xl">
        <div className="max-w-2xl mb-16">
          <p className="text-brand-emerald font-bold tracking-widest uppercase text-sm mb-4">The Challenge</p>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 italic">Why the current agricultural system is failing both ends.</h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {problems.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 border border-white/10 rounded-3xl hover:border-brand-emerald/30 transition-colors"
            >
              <div className="text-brand-emerald mb-6">{p.icon}</div>
              <h3 className="text-xl font-bold mb-4">{p.title}</h3>
              <p className="text-zinc-400 leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const MarketplaceSection = ({ products }: { products: Product[] }) => {
  const [activeCategory, setActiveCategory] = useState('All');
  const categories = ['All', 'Vegetables', 'Fruits', 'Dairy', 'Organic', 'Grains'];
  
  const filteredProducts = activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  return (
    <section id="marketplace" className="section-padding">
      <div className="container-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
          <div className="max-w-xl">
            <p className="text-brand-emerald font-bold tracking-widest uppercase text-sm mb-4">Direct Marketplace</p>
            <h2 className="text-4xl md:text-5xl font-bold">Featured Harvest Today</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "px-6 py-2 rounded-full text-sm font-medium transition-all",
                  activeCategory === cat 
                    ? "bg-brand-emerald text-white" 
                    : "bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((p) => (
              <motion.div
                layout
                key={p.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="group glass-card p-4 rounded-[2rem] hover:ring-2 hover:ring-brand-emerald/20 transition-all cursor-pointer"
              >
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-6">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {p.isOrganic && (
                    <div className="absolute top-4 left-4 bg-brand-olive text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1">
                      <Leaf size={12} /> Organic
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-zinc-900 rounded-full p-2">
                    <ShoppingBag size={18} />
                  </div>
                </div>
                
                <div className="px-2">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-lg font-bold font-sans">{p.name}</h4>
                    <div className="text-right">
                      <span className="text-xl font-bold text-brand-emerald">${p.price}</span>
                      <span className="text-zinc-500 text-xs font-medium ml-1">/{p.unit}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-zinc-500 text-sm mb-6">
                    <MapPin size={14} className="text-brand-emerald" />
                    <span>{p.farmerName}</span>
                    <span className="mx-1">•</span>
                    <div className="flex items-center gap-1">
                      <Star size={14} className="text-brand-amber" fill="currentColor" />
                      <span>{p.rating}</span>
                    </div>
                  </div>
                  
                  <button className="w-full bg-zinc-100 group-hover:bg-brand-emerald group-hover:text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                    Add to Cart <ArrowRight size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

const TechnologySection = () => {
  const chartData = [
    { name: 'Mon', demand: 4000, supply: 2400 },
    { name: 'Tue', demand: 3000, supply: 1398 },
    { name: 'Wed', demand: 2000, supply: 9800 },
    { name: 'Thu', demand: 2780, supply: 3908 },
    { name: 'Fri', demand: 1890, supply: 4800 },
    { name: 'Sat', demand: 2390, supply: 3800 },
    { name: 'Sun', demand: 3490, supply: 4300 },
  ];

  return (
    <section id="technology" className="section-padding bg-zinc-50">
      <div className="container-xl grid lg:grid-cols-2 gap-20 items-center">
        <div>
          <p className="text-brand-emerald font-bold tracking-widest uppercase text-sm mb-4">Precision Agri-Tech</p>
          <h2 className="text-4xl md:text-5xl font-bold mb-8">AI-Driven Demand Forecasting</h2>
          <p className="text-lg text-zinc-600 mb-10 leading-relaxed">
            Our proprietary algorithm analyzes hyper-local purchasing patterns to guide crop planting schedules, 
            virtually eliminating post-harvest wastage and stabilizing farmer income.
          </p>
          
          <div className="space-y-6">
            {[
              { title: "Dynamic Routing", desc: "O(n) optimized delivery routes for zero-emission logistics." },
              { title: "Blockchain SKU", desc: "Scan any product QR for full seed-to-shelf traceability." },
              { title: "Personalized Discovery", desc: "Smart recommendations based on your nutritional needs." }
            ].map((item, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-6 h-6 rounded-full bg-brand-emerald/20 flex items-center justify-center text-brand-emerald shrink-0 mt-1">
                  <ChevronRight size={14} />
                </div>
                <div>
                  <h4 className="font-bold mb-1">{item.title}</h4>
                  <p className="text-sm text-zinc-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-8 rounded-[2rem] h-[400px]">
          <div className="flex items-center justify-between mb-8">
            <h5 className="font-bold flex items-center gap-2">
              <BarChart3 size={18} className="text-brand-emerald" /> Real-time Demand Engine
            </h5>
            <div className="flex gap-4 text-xs font-bold text-zinc-400">
              <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-brand-emerald" /> PREDICTED</div>
              <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-brand-olive" /> ACTUAL</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Area type="monotone" dataKey="demand" stroke="#059669" fillOpacity={1} fill="url(#colorDemand)" strokeWidth={3} />
              <Area type="monotone" dataKey="supply" stroke="#65a30d" fillOpacity={0} strokeWidth={2} strokeDasharray="5 5" />
              <XAxis dataKey="name" hide />
              <YAxis hide />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
};

const ImpactSection = () => {
  const stats = [
    { label: "Farmer Income", value: "+30%", sub: "Net Profit Increase", color: "text-brand-emerald" },
    { label: "Consumer Savings", value: "-15%", sub: "Direct Price Reduction", color: "text-brand-amber" },
    { label: "Food Waste", value: "40%", sub: "Reduction via AI Planning", color: "text-brand-olive" },
    { label: "Traceability", value: "100%", sub: "Transparent Source", color: "text-zinc-900" },
  ];

  return (
    <section id="impact" className="section-padding overflow-hidden relative">
       <div className="container-xl grid lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-10 rounded-[2.5rem] flex flex-col items-center text-center group transition-all"
            >
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] mb-6">{stat.label}</p>
              <h3 className={cn("text-6xl font-black mb-4", stat.color)}>{stat.value}</h3>
              <p className="font-medium text-zinc-400">{stat.sub}</p>
            </motion.div>
          ))}
       </div>
    </section>
  );
};

const WaitlistSection = () => {
  const [formData, setFormData] = useState({ fullName: '', email: '', role: 'Consumer' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      await api.joinWaitlist(formData);
      setStatus('success');
      setFormData({ fullName: '', email: '', role: 'Consumer' });
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || 'Failed to join waitlist');
    }
  };

  return (
    <section className="section-padding">
      <div className="container-xl bg-brand-emerald rounded-[3rem] p-12 lg:p-24 relative overflow-hidden">
        {/* Background Graphic */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/10 -skew-x-12 translate-x-20" />
        
        <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center">
          <div className="text-white">
            <h2 className="text-4xl md:text-6xl font-bold mb-8 leading-tight">Join the Future of<br />Agri-Commerce.</h2>
            <p className="text-brand-stone/80 text-xl mb-12">
              Whether you're a farmer looking for fair value or a consumer seeking purity, 
              be the first to experience the AgroDirect revolution.
            </p>
            <div className="flex gap-8">
               <div className="flex -space-x-4">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="w-12 h-12 rounded-full border-4 border-brand-emerald overflow-hidden bg-zinc-200">
                      <img src={`https://i.pravatar.cc/150?u=${i}`} alt="User" />
                    </div>
                  ))}
               </div>
               <div>
                  <p className="font-bold">1,240+</p>
                  <p className="text-sm opacity-80">Local farmers joined this week</p>
               </div>
            </div>
          </div>

          <div className="bg-white p-10 rounded-[2rem] shadow-2xl">
            <form className="space-y-6" onSubmit={handleSubmit}>
              {status === 'success' && (
                <div className="bg-brand-emerald/10 text-brand-emerald p-4 rounded-xl font-bold">
                  Successfully joined the waitlist! We'll be in touch soon.
                </div>
              )}
              {status === 'error' && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl font-bold">
                  {errorMessage}
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-zinc-500 mb-2">FULL NAME</label>
                <input 
                  type="text" 
                  required
                  placeholder="John Doe" 
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="w-full px-6 py-4 rounded-xl bg-zinc-50 border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-brand-emerald/20 transition-all font-medium" 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-zinc-500 mb-2">EMAIL ADDRESS</label>
                <input 
                  type="email" 
                  required
                  placeholder="john@company.com" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-6 py-4 rounded-xl bg-zinc-50 border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-brand-emerald/20 transition-all font-medium" 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-zinc-500 mb-2">I AM A...</label>
                <select 
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  className="w-full px-6 py-4 rounded-xl bg-zinc-50 border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-brand-emerald/20 transition-all font-medium"
                >
                  <option value="Consumer">Consumer</option>
                  <option value="Farmer">Farmer</option>
                  <option value="Investor">Investor</option>
                  <option value="Delivery Partner">Delivery Partner</option>
                </select>
              </div>
              <button disabled={status === 'loading'} className="w-full btn-primary mt-4 disabled:opacity-50">
                {status === 'loading' ? 'Joining...' : 'Join Private Beta'}
              </button>
              <p className="text-center text-xs text-zinc-400 font-medium">By joining, you agree to our Terms of Fair Practice.</p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-zinc-50 border-t border-zinc-200 pt-20 pb-10">
      <div className="container-xl section-padding pt-0">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-brand-emerald rounded-xl flex items-center justify-center text-white">
                <Leaf size={24} />
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight">AgroDirect AI</span>
            </div>
            <p className="text-zinc-500 max-w-sm mb-8 leading-relaxed">
              Empowering farmers with sovereign technology and consumers with direct, transparent access to nature's best.
            </p>
            <div className="flex gap-4">
              {[Globe, ShieldCheck, Zap].map((Icon, i) => (
                <div key={i} className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-brand-emerald hover:border-brand-emerald transition-all cursor-pointer">
                  <Icon size={18} />
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h5 className="font-bold mb-6 text-sm uppercase tracking-widest">Platform</h5>
            <ul className="space-y-4 text-zinc-500 text-sm">
              <li><a href="#" className="hover:text-brand-emerald transition-colors">How it Works</a></li>
              <li><a href="#" className="hover:text-brand-emerald transition-colors">Marketplace</a></li>
              <li><a href="#" className="hover:text-brand-emerald transition-colors">Seller Portal</a></li>
              <li><a href="#" className="hover:text-brand-emerald transition-colors">Traceability</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold mb-6 text-sm uppercase tracking-widest">Company</h5>
            <ul className="space-y-4 text-zinc-500 text-sm">
              <li><a href="#" className="hover:text-brand-emerald transition-colors">Our Mission</a></li>
              <li><a href="#" className="hover:text-brand-emerald transition-colors">Sustainability</a></li>
              <li><a href="#" className="hover:text-brand-emerald transition-colors">Press Kit</a></li>
              <li><a href="#" className="hover:text-brand-emerald transition-colors">Contact</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold mb-6 text-sm uppercase tracking-widest">Legal</h5>
            <ul className="space-y-4 text-zinc-500 text-sm">
              <li><a href="#" className="hover:text-brand-emerald transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-brand-emerald transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-brand-emerald transition-colors">Cookie Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-20 pt-8 border-t border-zinc-200 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold text-zinc-400">
          <p>© 2026 AGRODIRECT AI. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-8">
            <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-brand-emerald" /> SYSTEM STATUS: OPERATIONAL</span>
            <span>SECURE PAYMENTS POWERED BY UPI & BLOCKCHAIN</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

// --- Main App ---

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [fetchedProducts, fetchedFarmers] = await Promise.all([
          api.getProducts(),
          api.getFarmers()
        ]);
        setProducts(fetchedProducts);
        setFarmers(fetchedFarmers);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50">
        <div className="w-12 h-12 border-4 border-brand-emerald border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="font-bold text-zinc-600 tracking-widest uppercase text-sm">Loading AgroDirect AI</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden">
      <Navbar />
      <Hero farmers={farmers} />
      <div id="impact">
        <ImpactSection />
      </div>
      <ProblemSection />
      <TechnologySection />
      <MarketplaceSection products={products} />

      {/* How It Works Section */}
      <section className="section-padding bg-zinc-50 border-y border-zinc-200">
        <div className="container-xl">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <p className="text-brand-emerald font-bold tracking-widest uppercase text-sm mb-4">The Process</p>
            <h2 className="text-4xl md:text-5xl font-bold">How Direct Commerce Works</h2>
          </div>
          
          <div className="grid md:grid-cols-5 gap-4 relative">
             {/* Connector Line (Desktop) */}
             <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-zinc-200 -z-10 -translate-y-12" />
             
             {[
               { icon: <Leaf />, title: "Farmers Upload", desc: "Digital inventory logging" },
               { icon: <Globe />, title: "AI Prediction", desc: "Demand-supply balancing" },
               { icon: <ShoppingBag />, title: "Direct Order", desc: "Secure transparent pricing" },
               { icon: <ShieldCheck />, title: "Quality Check", desc: "Traceability validation" },
               { icon: <Truck />, title: "Eco Delivery", desc: "Same-day doorstep arrival" }
             ].map((step, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex flex-col items-center text-center p-6"
                >
                   <div className="w-16 h-16 rounded-2xl bg-white shadow-lg flex items-center justify-center text-brand-emerald mb-6 group-hover:scale-110 transition-all border border-zinc-100">
                      {step.icon}
                   </div>
                   <div className="bg-brand-emerald text-white text-[10px] font-bold w-6 h-6 rounded-full flex items-center justify-center mb-4 border-4 border-white shadow-sm">
                      {i + 1}
                   </div>
                   <h4 className="font-bold text-sm mb-2">{step.title}</h4>
                   <p className="text-xs text-zinc-500 leading-relaxed">{step.desc}</p>
                </motion.div>
             ))}
          </div>
        </div>
      </section>
      
      {/* Featured Farmer Section */}
      <section id="farmers" className="section-padding bg-zinc-900 text-white">
        <div className="container-xl">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div className="max-w-2xl">
              <p className="text-brand-emerald font-bold tracking-widest uppercase text-sm mb-4">The Producers</p>
              <h2 className="text-4xl md:text-5xl font-bold">Meet Our Verified Farmers</h2>
            </div>
            <button className="btn-primary">View All Partners</button>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12">
            {farmers.map((farmer, i) => (
              <motion.div
                key={farmer.id}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden group hover:border-brand-emerald/30 transition-all"
              >
                <div className="flex flex-col sm:flex-row h-full">
                  <div className="sm:w-2/5 relative">
                    <img src={farmer.image} alt={farmer.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-brand-emerald/10 mix-blend-overlay group-hover:bg-transparent transition-all" />
                  </div>
                  <div className="sm:w-3/5 p-8 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-2xl font-bold">{farmer.name}</h3>
                        <div className="bg-brand-emerald/20 text-brand-emerald text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1">
                          <ShieldCheck size={12} /> Verified
                        </div>
                      </div>
                      <p className="text-zinc-400 text-sm mb-6 leading-relaxed">"{farmer.story}"</p>
                      <div className="space-y-2 mb-8">
                        <div className="flex items-center gap-2 text-zinc-300 text-xs">
                          <MapPin size={14} className="text-brand-emerald" /> {farmer.location}
                        </div>
                        <div className="flex items-center gap-2 text-zinc-300 text-xs text-brand-amber">
                           <Star size={14} fill="currentColor" /> {farmer.rating} Rated Farm
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {farmer.specialties.map(s => (
                        <span key={s} className="bg-white/10 px-3 py-1 rounded-lg text-[10px] font-bold text-zinc-300">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Features Bento Grid */}
      <section className="section-padding">
        <div className="container-xl grid md:grid-cols-4 gap-6">
           <div className="md:col-span-2 glass-card p-10 rounded-[2.5rem] flex flex-col justify-between min-h-[300px]">
              <div>
                <ScanQrCode size={32} className="text-brand-emerald mb-6" />
                <h3 className="text-3xl font-bold mb-4">Product Traceability</h3>
                <p className="text-zinc-500">Every harvest is minted on the blockchain to ensure 100% transparency from farm to table.</p>
              </div>
              <div className="flex justify-end"><ArrowRight className="text-zinc-300" /></div>
           </div>
           
           <div className="glass-card p-10 rounded-[2.5rem] flex flex-col justify-between bg-zinc-900 border-none group overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-emerald/20 rounded-full blur-3xl -translate-y-12 translate-x-12" />
              <div className="relative z-10">
                <Truck size={32} className="text-brand-emerald mb-6" />
                <h3 className="text-2xl font-bold text-white mb-4">Fast Delivery</h3>
                <p className="text-zinc-500 text-sm">Hyper-local routing for <br />harvest-to-door in 12 hours.</p>
              </div>
           </div>

           <div className="glass-card p-10 rounded-[2.5rem] flex flex-col justify-between bg-brand-olive border-none">
              <div>
                <Wallet size={32} className="text-white mb-6" />
                <h3 className="text-2xl font-bold text-white mb-4">Secure UPI</h3>
                <p className="text-white/70 text-sm">Instant farmer payouts upon successful delivery.</p>
              </div>
           </div>
        </div>
      </section>

      <WaitlistSection />
      <Footer />
    </div>
  );
}
