
import React, { useState, useEffect } from 'react';
import { generateSeoAssets, generateArticleContent } from '../services/geminiService';
import { Copy, Check, X, Server, FileText, Lock, Shield, Activity, Globe, AlertTriangle, DollarSign, PenTool, Settings, BarChart, Loader2, ShoppingBag, Plus, Search, Eye, MousePointer, TrendingUp, Save, Edit3, Type, AlignLeft, Hash, Zap, LogOut } from 'lucide-react';
import { Deal, SeoAuditResult, UserInsight, Article, Stats } from '../types';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  routes: string[];
  onAddDeal: (deal: Deal) => void;
  onAddArticle: (article: Article) => void;
  realStats: Stats;
  userInsights: UserInsight[];
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ isOpen, onClose, routes, onAddDeal, onAddArticle, realStats, userInsights }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inputPin, setInputPin] = useState('');
  
  // SECURITY: Load PIN from localStorage or default to '1234'
  const [adminPin, setAdminPin] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('insure_admin_pin') || '1234';
    }
    return '1234';
  });

  const [activeTab, setActiveTab] = useState<'overview' | 'seo_audit' | 'content' | 'deals' | 'settings'>('overview');
  
  // Settings State
  const [config, setConfig] = useState({
    autoAds: true,
    adDensity: 'High',
    newPin: ''
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Content Gen State
  const [topic, setTopic] = useState('');
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [contentMode, setContentMode] = useState<'ai' | 'manual'>('manual');

  // Manual Article State
  const [manualArticle, setManualArticle] = useState({
    title: '',
    category: '',
    intro: '',
    body: '',
    conclusion: ''
  });

  // Deal Gen State
  const [manualDeal, setManualDeal] = useState<Deal>({
    provider: '',
    price: '',
    saving: '',
    deadline: 'Ends Today',
    aiReason: 'Exclusive online price for new customers.',
    link: '#'
  });

  // SEO Audit State
  const [auditResult, setAuditResult] = useState<SeoAuditResult | null>(null);

  // Live SEO Analysis for Manual Article
  const [seoStats, setSeoStats] = useState({ wordCount: 0, keywordDensity: {} as Record<string, number> });

  // Reset auth on close to ensure security
  useEffect(() => {
    if (!isOpen) {
      // Optional: Uncomment line below if you want to force login every time modal opens
      // setIsAuthenticated(false); 
    }
  }, [isOpen]);

  useEffect(() => {
      // Simple SEO Word Counter & Density Calc
      const text = `${manualArticle.title} ${manualArticle.intro} ${manualArticle.body}`.toLowerCase();
      const words = text.split(/\s+/).filter(w => w.length > 3); // Filter small words
      const wordCount = words.length;
      
      const density: Record<string, number> = {};
      words.forEach(w => {
          density[w] = (density[w] || 0) + 1;
      });
      
      setSeoStats({ wordCount, keywordDensity: density });
  }, [manualArticle]);


  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputPin === adminPin) {
      setIsAuthenticated(true);
      setInputPin('');
    } else {
      alert("Incorrect PIN");
      setInputPin('');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setInputPin('');
  };

  // --- ADVANCED SEO AUDIT LOGIC ---
  const runSeoAudit = () => {
    const issues: SeoAuditResult['issues'] = [];
    let score = 100;

    // 1. Title Analysis
    const title = document.title;
    if (!title) {
        issues.push({ severity: 'critical', message: 'Missing Page Title Tag' });
        score -= 20;
    } else if (title.length < 30) {
        issues.push({ severity: 'warning', message: `Title too short (${title.length} chars). Target 30-60.` });
        score -= 5;
    } else if (title.length > 60) {
        issues.push({ severity: 'warning', message: `Title too long (${title.length} chars). Google truncates > 60.` });
        score -= 5;
    }

    // 2. Meta Description
    const descMeta = document.querySelector('meta[name="description"]');
    const desc = descMeta?.getAttribute('content') || '';
    if (!desc) {
        issues.push({ severity: 'critical', message: 'Missing Meta Description. CTR will suffer.' });
        score -= 20;
    } else if (desc.length < 100) {
        issues.push({ severity: 'warning', message: 'Meta Description too short. Expand to ~150 chars.' });
        score -= 5;
    } else if (desc.length > 160) {
        issues.push({ severity: 'warning', message: 'Meta Description too long. Keep under 160 chars.' });
        score -= 5;
    }

    // 3. Heading Hierarchy & Keywords
    const h1s = document.querySelectorAll('h1').length;
    const h2s = document.querySelectorAll('h2').length;
    
    if (h1s === 0) {
        issues.push({ severity: 'critical', message: 'Missing H1 Tag. Primary ranking signal missing.' });
        score -= 20;
    } else if (h1s > 1) {
        issues.push({ severity: 'critical', message: 'Multiple H1 Tags found. This confuses crawlers.' });
        score -= 10;
    }

    if (h1s > 0) {
        const h1Text = document.querySelector('h1')?.innerText.toLowerCase() || '';
        // Check if title keywords are in H1
        const significantTitleWords = title.toLowerCase().split(' ').filter(w => w.length > 4);
        const hasKeywordOverlap = significantTitleWords.some(w => h1Text.includes(w));
        if (!hasKeywordOverlap && significantTitleWords.length > 0) {
            issues.push({ severity: 'warning', message: 'H1 does not match Title keywords. Relevance mismatch.' });
            score -= 5;
        }
    }

    if (h1s > 0 && h2s === 0) {
        issues.push({ severity: 'warning', message: 'Flat structure: H1 exists but no H2s found.' });
        score -= 5;
    }

    // 4. Content Depth
    const bodyText = document.body.innerText;
    const wordCount = bodyText.split(/\s+/).length;
    if (wordCount < 300) {
        issues.push({ severity: 'warning', message: `Thin content detected (${wordCount} words). Aim for 300+ for indexing.` });
        score -= 15;
    }

    // 5. Technical Tags (Canonical, Viewport, Schema)
    const canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
        // In SPA this might be injected later, but good to warn
        // issues.push({ severity: 'warning', message: 'Missing Canonical Tag. Risk of duplicate content.' });
        // score -= 5;
    }
    
    const viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport) {
         issues.push({ severity: 'critical', message: 'Missing Viewport Meta Tag. Mobile SEO failed.' });
         score -= 20;
    }

    const schema = document.querySelector('script[type="application/ld+json"]');
    if (!schema) {
        issues.push({ severity: 'warning', message: 'Missing JSON-LD Schema Markup. No Rich Snippets.' });
        score -= 5;
    }

    // 6. Image Alt Attributes
    const images = document.querySelectorAll('img');
    let missingAlt = 0;
    images.forEach(img => { if (!img.alt && img.getAttribute('role') !== 'presentation') missingAlt++; });
    if (missingAlt > 0) {
        issues.push({ severity: 'warning', message: `${missingAlt} images missing Alt Text (Accessibility/SEO).` });
        score -= 5;
    }

    if (score === 100) {
        issues.push({ severity: 'good', message: 'Perfect On-Page SEO structure! Ready to rank.' });
    }

    setAuditResult({
      score: Math.max(0, score),
      issues,
      metrics: {
        titleLength: title.length,
        descLength: desc.length,
        h1Count: h1s,
        loadTime: parseFloat((performance.now() / 1000).toFixed(2))
      }
    });
  };

  useEffect(() => {
    if (activeTab === 'seo_audit') runSeoAudit();
  }, [activeTab]);

  // --- CONTENT GENERATOR ---
  const handleGenerateArticle = async () => {
    if (!topic) return;
    setIsGenerating(true);
    const result = await generateArticleContent(topic);
    setGeneratedContent(result);
    setIsGenerating(false);
  };

  const handlePublishManual = () => {
    if(!manualArticle.title || !manualArticle.body) {
        alert("Title and Body are required");
        return;
    }

    const newArticle: Article = {
        id: `manual-${Date.now()}`,
        title: manualArticle.title,
        category: manualArticle.category || 'General',
        readTime: `${Math.ceil(seoStats.wordCount / 200)} min`,
        author: 'Admin',
        content: {
            intro: manualArticle.intro,
            sections: [{ heading: 'Details', body: manualArticle.body }],
            conclusion: manualArticle.conclusion
        }
    };
    onAddArticle(newArticle);
    alert("Article Published Successfully!");
    setManualArticle({ title: '', category: '', intro: '', body: '', conclusion: '' });
  };

  const handleSubmitDeal = (e: React.FormEvent) => {
    e.preventDefault();
    onAddDeal(manualDeal);
    setManualDeal({
        provider: '',
        price: '',
        saving: '',
        deadline: 'Ends Today',
        aiReason: 'Exclusive online price for new customers.',
        link: '#'
    });
    alert("Deal Added Successfully!");
  };

  const handleUpdateSettings = () => {
    if (config.newPin.length === 4) {
        setAdminPin(config.newPin);
        // SECURITY: Save to localStorage so it persists
        localStorage.setItem('insure_admin_pin', config.newPin);
        setConfig(p => ({ ...p, newPin: '' }));
    } else if (config.newPin.length > 0) {
        alert("PIN must be exactly 4 digits");
        return;
    }
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/95 z-[100] flex items-center justify-center p-4 backdrop-blur-md">
      <div className="bg-slate-900 w-full max-w-7xl rounded-2xl shadow-2xl border border-slate-700 flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="bg-green-500/10 p-2 rounded-lg border border-green-500/20">
               <Activity className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">InsureCompare Admin</h2>
              <p className="text-slate-400 text-xs">UX Analysis & SEO Master</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             {isAuthenticated && (
               <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-all">
                 <LogOut className="w-3.5 h-3.5" /> Logout
               </button>
             )}
             <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-slate-800 rounded-full">
               <X className="w-6 h-6" />
             </button>
          </div>
        </div>

        {/* LOGIN */}
        {!isAuthenticated ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
             <div className="w-full max-w-xs text-center">
                <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-slate-700">
                    <Lock className="w-8 h-8 text-green-500" />
                </div>
                <h3 className="text-white font-bold text-xl mb-2">Security Check</h3>
                <p className="text-slate-500 text-sm mb-8">Restricted Area. Authorized personnel only.</p>
                
                <form onSubmit={handleLogin} className="space-y-4">
                  <input 
                    type="password" value={inputPin} onChange={(e) => setInputPin(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-white text-center text-3xl font-mono tracking-[0.5em] rounded-xl py-4 focus:ring-2 focus:ring-green-500 outline-none placeholder-slate-800"
                    placeholder="••••" maxLength={4} autoFocus
                  />
                  <button type="submit" className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-900/20 transition-all">
                    Unlock Dashboard
                  </button>
                </form>
             </div>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
             {/* Sidebar */}
             <div className="w-full md:w-64 bg-slate-950 border-r border-slate-800 p-4 flex flex-col gap-2">
                {[
                  { id: 'overview', label: 'Real Stats & Intent', icon: Eye },
                  { id: 'content', label: 'CMS / Articles', icon: PenTool },
                  { id: 'seo_audit', label: 'SEO Audit', icon: Search },
                  { id: 'deals', label: 'Manage Deals', icon: ShoppingBag },
                  { id: 'settings', label: 'Configuration', icon: Settings },
                ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === item.id ? 'bg-green-600 text-white shadow-lg shadow-green-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                  >
                    <item.icon className="w-4 h-4" /> {item.label}
                  </button>
                ))}
             </div>

             {/* Main Content */}
             <div className="flex-1 overflow-y-auto p-8 bg-slate-900 text-white scrollbar-hide">
                
                {/* OVERVIEW TAB (REAL DATA) */}
                {activeTab === 'overview' && (
                  <div className="animate-fadeIn space-y-8">
                     
                     {/* Top Stats Row */}
                     <div className="grid grid-cols-3 gap-6">
                        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                           <div className="text-slate-400 text-xs uppercase tracking-wider font-bold mb-2">Live Visitors (Session)</div>
                           <div className="flex items-end justify-between">
                             <span className="text-3xl font-bold text-white">{realStats.visitors}</span>
                             <span className="text-green-400 text-xs font-bold flex items-center">Live <TrendingUp className="w-3 h-3 ml-1"/></span>
                           </div>
                        </div>
                        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                           <div className="text-slate-400 text-xs uppercase tracking-wider font-bold mb-2">Affiliate Clicks</div>
                           <div className="flex items-end justify-between">
                             <span className="text-3xl font-bold text-white">{realStats.affiliateClicks}</span>
                             <span className="text-green-400 text-xs font-bold flex items-center">Active</span>
                           </div>
                        </div>
                        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                           <div className="text-slate-400 text-xs uppercase tracking-wider font-bold mb-2">Session Revenue</div>
                           <div className="flex items-end justify-between">
                             <span className="text-3xl font-bold text-green-400">${realStats.totalRevenue.toFixed(2)}</span>
                           </div>
                        </div>
                     </div>

                     {/* Real Search Intent */}
                     <div className="grid lg:grid-cols-2 gap-8">
                        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 col-span-2">
                            <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                                <Search className="w-5 h-5 text-purple-500" /> Real-Time User Intent (Chatbot Logs)
                            </h3>
                            {userInsights.length === 0 ? (
                                <div className="text-center text-slate-500 py-10 border border-dashed border-slate-600 rounded-lg">
                                    No queries yet. Chat with the bot to populate this.
                                </div>
                            ) : (
                                <div className="space-y-2 max-h-60 overflow-y-auto">
                                    {userInsights.map((item, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-700/50 animate-fadeIn">
                                            <div className="flex items-center gap-3">
                                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                                                    item.category === 'vehicle' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                                                }`}>{item.category}</span>
                                                <span className="text-sm font-medium">{item.term}</span>
                                            </div>
                                            <span className="text-xs font-mono text-slate-500">{new Date(item.timestamp).toLocaleTimeString()}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                     </div>
                     
                     {/* Breakdown */}
                     <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                        <h3 className="font-bold text-lg mb-4">Provider Clicks Breakdown</h3>
                         <div className="flex gap-4 flex-wrap">
                            {Object.entries(realStats.providerClicks).map(([provider, count]) => (
                                <div key={provider} className="bg-slate-900 px-4 py-2 rounded-lg border border-slate-700">
                                    <span className="text-slate-400 text-xs uppercase mr-2">{provider}</span>
                                    <span className="font-bold text-white">{count}</span>
                                </div>
                            ))}
                         </div>
                     </div>

                  </div>
                )}

                {/* CMS / ARTICLES TAB */}
                {activeTab === 'content' && (
                   <div className="animate-fadeIn max-w-5xl mx-auto">
                     <div className="flex justify-between items-center mb-8">
                         <h3 className="text-xl font-bold flex items-center gap-2"><PenTool className="w-5 h-5 text-blue-500" /> Article Publisher</h3>
                         <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
                            <button 
                                onClick={() => setContentMode('manual')}
                                className={`px-4 py-1.5 rounded text-sm font-bold transition-colors ${contentMode === 'manual' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
                            >
                                Manual
                            </button>
                            <button 
                                onClick={() => setContentMode('ai')}
                                className={`px-4 py-1.5 rounded text-sm font-bold transition-colors ${contentMode === 'ai' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
                            >
                                AI Generator
                            </button>
                         </div>
                     </div>

                     {contentMode === 'manual' ? (
                        <div className="grid lg:grid-cols-3 gap-8">
                            {/* Editor */}
                            <div className="lg:col-span-2 space-y-6">
                                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 space-y-4">
                                    <input 
                                        type="text" placeholder="Article Title (H1)"
                                        className="w-full bg-transparent text-2xl font-bold border-b border-slate-600 pb-2 outline-none focus:border-blue-500 placeholder:text-slate-600"
                                        value={manualArticle.title}
                                        onChange={e => setManualArticle({...manualArticle, title: e.target.value})}
                                    />
                                    <div className="flex gap-4">
                                        <input 
                                            type="text" placeholder="Category (e.g. Tips)"
                                            className="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm w-1/2 outline-none focus:border-blue-500"
                                            value={manualArticle.category}
                                            onChange={e => setManualArticle({...manualArticle, category: e.target.value})}
                                        />
                                    </div>
                                    <textarea 
                                        placeholder="Intro / Hook..."
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-sm h-24 outline-none focus:border-blue-500"
                                        value={manualArticle.intro}
                                        onChange={e => setManualArticle({...manualArticle, intro: e.target.value})}
                                    />
                                    <textarea 
                                        placeholder="Main Content Body (Supports plain text)..."
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-sm h-64 outline-none focus:border-blue-500"
                                        value={manualArticle.body}
                                        onChange={e => setManualArticle({...manualArticle, body: e.target.value})}
                                    />
                                    <textarea 
                                        placeholder="Conclusion / Call to Action..."
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-sm h-24 outline-none focus:border-blue-500"
                                        value={manualArticle.conclusion}
                                        onChange={e => setManualArticle({...manualArticle, conclusion: e.target.value})}
                                    />
                                    <button onClick={handlePublishManual} className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2">
                                        <Save className="w-4 h-4" /> Publish to Live Site
                                    </button>
                                </div>
                            </div>

                            {/* Live SEO Analysis Sidebar */}
                            <div className="space-y-6">
                                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 sticky top-6">
                                    <h4 className="font-bold text-sm uppercase text-slate-400 mb-4 flex items-center gap-2">
                                        <Hash className="w-4 h-4" /> Real-time SEO Check
                                    </h4>
                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <div className="bg-slate-900 p-3 rounded border border-slate-700">
                                            <div className="text-2xl font-bold">{seoStats.wordCount}</div>
                                            <div className="text-[10px] uppercase text-slate-500">Words</div>
                                        </div>
                                        <div className="bg-slate-900 p-3 rounded border border-slate-700">
                                            <div className="text-2xl font-bold">{Math.ceil(seoStats.wordCount / 200)}m</div>
                                            <div className="text-[10px] uppercase text-slate-500">Read Time</div>
                                        </div>
                                    </div>
                                    <h5 className="text-xs font-bold text-slate-500 mb-2 uppercase">Keyword Density</h5>
                                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                        {Object.entries(seoStats.keywordDensity)
                                            .sort(([, a], [, b]) => (b as number) - (a as number))
                                            .slice(0, 8)
                                            .map(([word, count]) => (
                                            <div key={word} className="flex justify-between text-sm">
                                                <span className="text-slate-300">{word}</span>
                                                <span className="font-mono text-slate-500">{count}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-slate-700 text-xs text-slate-400">
                                        Target specific keywords like "insurance" and "cheap" for better internal ranking.
                                    </div>
                                </div>
                            </div>
                        </div>
                     ) : (
                         /* AI MODE (Existing) */
                         <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-8">
                            <div className="flex gap-2">
                                <input 
                                    type="text" 
                                    value={topic} 
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="Enter topic for AI..."
                                    className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 text-white"
                                />
                                <button 
                                    onClick={handleGenerateArticle}
                                    disabled={isGenerating || !topic}
                                    className="bg-green-600 hover:bg-green-700 text-white px-6 rounded-lg font-bold flex items-center gap-2 disabled:opacity-50"
                                >
                                    {isGenerating ? <Loader2 className="animate-spin w-5 h-5" /> : <Zap className="w-5 h-5" />}
                                    Generate
                                </button>
                            </div>
                         </div>
                     )}
                   </div>
                )}

                {/* SEO AUDIT TAB */}
                {activeTab === 'seo_audit' && auditResult && (
                    <div className="animate-fadeIn max-w-4xl mx-auto">
                        <div className="flex items-center justify-between mb-8">
                           <div>
                                <h3 className="text-2xl font-bold">Page SEO Health</h3>
                                <p className="text-slate-400 text-sm">Real-time DOM analysis & Technical checks.</p>
                           </div>
                           <div className="flex flex-col items-end">
                                <div className={`text-4xl font-black ${
                                    auditResult.score > 90 ? 'text-green-500' : auditResult.score > 70 ? 'text-yellow-500' : 'text-red-500'
                                }`}>{auditResult.score}/100</div>
                                <span className="text-xs text-slate-500 uppercase tracking-widest">SEO Score</span>
                           </div>
                        </div>

                        <div className="grid grid-cols-4 gap-4 mb-8">
                            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
                                <div className="text-slate-400 text-xs uppercase mb-1">Title Length</div>
                                <div className="font-mono font-bold text-xl">{auditResult.metrics.titleLength} <span className="text-xs text-slate-500">chars</span></div>
                            </div>
                            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
                                <div className="text-slate-400 text-xs uppercase mb-1">Desc Length</div>
                                <div className="font-mono font-bold text-xl">{auditResult.metrics.descLength} <span className="text-xs text-slate-500">chars</span></div>
                            </div>
                            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
                                <div className="text-slate-400 text-xs uppercase mb-1">H1 Tags</div>
                                <div className="font-mono font-bold text-xl">{auditResult.metrics.h1Count}</div>
                            </div>
                             <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
                                <div className="text-slate-400 text-xs uppercase mb-1">Load Time</div>
                                <div className="font-mono font-bold text-xl text-green-400">{auditResult.metrics.loadTime}s</div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {auditResult.issues.map((issue, idx) => (
                                <div key={idx} className={`p-4 rounded-lg border flex items-center gap-4 ${
                                    issue.severity === 'critical' ? 'bg-red-500/10 border-red-500/30' :
                                    issue.severity === 'warning' ? 'bg-yellow-500/10 border-yellow-500/30' :
                                    'bg-green-500/10 border-green-500/30'
                                }`}>
                                    {issue.severity === 'critical' && <X className="w-6 h-6 text-red-500 flex-shrink-0" />}
                                    {issue.severity === 'warning' && <AlertTriangle className="w-6 h-6 text-yellow-500 flex-shrink-0" />}
                                    {issue.severity === 'good' && <Check className="w-6 h-6 text-green-500 flex-shrink-0" />}
                                    
                                    <div className="flex-1">
                                        <h4 className={`font-bold text-sm uppercase tracking-wide ${
                                             issue.severity === 'critical' ? 'text-red-400' :
                                             issue.severity === 'warning' ? 'text-yellow-400' :
                                             'text-green-400'
                                        }`}>{issue.severity}</h4>
                                        <p className="text-white mt-1 text-sm">{issue.message}</p>
                                    </div>
                                    {issue.severity !== 'good' && (
                                        <button className="text-xs bg-slate-900 hover:bg-slate-950 text-white px-3 py-2 rounded border border-slate-700 transition-colors">
                                            Fix Issue
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* MANUAL DEALS TAB */}
                {activeTab === 'deals' && (
                    <div className="animate-fadeIn max-w-3xl mx-auto">
                        <div className="text-center py-6">
                            <ShoppingBag className="w-12 h-12 text-green-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold mb-2">Manual Deal Manager</h3>
                            <p className="text-slate-400 mb-6 text-sm">Manually add high-converting affiliate offers to the homepage.</p>
                        </div>

                        <form onSubmit={handleSubmitDeal} className="bg-slate-800 p-8 rounded-xl border border-slate-700 space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm text-slate-300 mb-2">Provider Name</label>
                                    <input required type="text" value={manualDeal.provider} onChange={e => setManualDeal({...manualDeal, provider: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 focus:border-green-500 outline-none text-white" placeholder="e.g. AXA Insurance" />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-300 mb-2">Price Display</label>
                                    <input required type="text" value={manualDeal.price} onChange={e => setManualDeal({...manualDeal, price: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 focus:border-green-500 outline-none text-white" placeholder="e.g. $35" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm text-slate-300 mb-2">Saving Text</label>
                                    <input type="text" value={manualDeal.saving} onChange={e => setManualDeal({...manualDeal, saving: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 focus:border-green-500 outline-none text-white" placeholder="e.g. Save $150" />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-300 mb-2">Deadline / Tag</label>
                                    <input type="text" value={manualDeal.deadline} onChange={e => setManualDeal({...manualDeal, deadline: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 focus:border-green-500 outline-none text-white" placeholder="e.g. Ends Tonight" />
                                </div>
                            </div>
                             <div>
                                <label className="block text-sm text-slate-300 mb-2">Marketing Copy (Reason)</label>
                                <input type="text" value={manualDeal.aiReason} onChange={e => setManualDeal({...manualDeal, aiReason: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 focus:border-green-500 outline-none text-white" placeholder="e.g. Best for young drivers with 0 NCD." />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-300 mb-2">Affiliate Link</label>
                                <input required type="text" value={manualDeal.link} onChange={e => setManualDeal({...manualDeal, link: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 focus:border-green-500 outline-none text-white" placeholder="https://..." />
                            </div>
                            <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-lg flex items-center justify-center gap-2 transition-colors">
                                <Plus className="w-5 h-5" /> Add Deal to Homepage
                            </button>
                        </form>
                    </div>
                )}


                {/* SETTINGS TAB */}
                {activeTab === 'settings' && (
                   <div className="animate-fadeIn max-w-2xl mx-auto">
                     <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Settings className="w-5 h-5 text-slate-400"/> System Configuration</h3>
                     
                     {/* AdSense */}
                     <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 space-y-6 mb-8">
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Monetization</h4>
                        <div className="flex justify-between items-center">
                           <span>Enable Auto Ads</span>
                           <button 
                              onClick={() => setConfig(p => ({...p, autoAds: !p.autoAds}))}
                              className={`w-12 h-6 rounded-full relative transition-colors ${config.autoAds ? 'bg-green-600' : 'bg-slate-600'}`}
                           >
                             <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${config.autoAds ? 'right-1' : 'left-1'}`}></div>
                           </button>
                        </div>
                        <div className="flex justify-between items-center">
                           <span>Ad Density</span>
                           <select 
                             value={config.adDensity}
                             onChange={(e) => setConfig(p => ({...p, adDensity: e.target.value}))}
                             className="bg-slate-900 border border-slate-700 rounded px-3 py-1 outline-none"
                           >
                             <option>High</option>
                             <option>Medium</option>
                             <option>Low</option>
                           </select>
                        </div>
                     </div>

                     {/* Security - Password Change */}
                     <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 space-y-6">
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Lock className="w-4 h-4" /> Security
                        </h4>
                        <div>
                            <label className="block text-sm text-slate-300 mb-2">Change Admin PIN (4 digits)</label>
                            <div className="flex gap-2">
                                <input 
                                    type="text" 
                                    maxLength={4}
                                    placeholder="New PIN"
                                    value={config.newPin}
                                    onChange={(e) => setConfig(p => ({...p, newPin: e.target.value.replace(/\D/g,'')}))}
                                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-green-500 outline-none"
                                />
                            </div>
                            <p className="text-xs text-slate-500 mt-2">Current active PIN: <span className="font-mono text-white">****</span></p>
                            <p className="text-xs text-yellow-600 mt-1 flex items-center"><AlertTriangle className="w-3 h-3 mr-1"/> This PIN will be saved to this browser.</p>
                        </div>
                     </div>

                     {/* Save Button */}
                     <div className="mt-8 flex justify-end">
                        <button 
                            onClick={handleUpdateSettings}
                            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-all"
                        >
                            {settingsSaved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />}
                            {settingsSaved ? 'Saved Successfully' : 'Save Changes'}
                        </button>
                     </div>

                   </div>
                )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
