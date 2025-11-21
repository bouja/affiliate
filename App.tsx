
import React, { useState, useEffect, useRef, Suspense, useCallback, memo, useMemo } from 'react';
import { Quote, FormData, ChatMessage, Article, Deal, Stats, UserInsight } from './types';
import SeoHead from './components/SeoHead';
import { getInsuranceAdvice, generateDailyDeals } from './services/geminiService';
import { 
  Shield, Star, Menu, X, MessageCircle, Send, ArrowRight, Check, Lock, ExternalLink, Zap, Info, Share2, Loader2
} from 'lucide-react';

// --- LAZY LOAD HEAVY COMPONENTS (Code Splitting) ---
// This ensures the heavy Admin Dashboard and Form logic isn't loaded until needed.
const QuoteForm = React.lazy(() => import('./components/QuoteForm'));
const AdminDashboard = React.lazy(() => import('./components/AdminDashboard'));

// Lazy load page views to reduce initial bundle size
const PageViews = import('./components/PageViews');
const LandingPage = React.lazy(() => PageViews.then(module => ({ default: module.LandingPage })));
const AboutPage = React.lazy(() => PageViews.then(module => ({ default: module.AboutPage })));
const ContactPage = React.lazy(() => PageViews.then(module => ({ default: module.ContactPage })));
const FAQPage = React.lazy(() => PageViews.then(module => ({ default: module.FAQPage })));
const GuidesPage = React.lazy(() => PageViews.then(module => ({ default: module.GuidesPage })));
const ArticleView = React.lazy(() => PageViews.then(module => ({ default: module.ArticleView })));
const GlossaryPage = React.lazy(() => PageViews.then(module => ({ default: module.GlossaryPage })));
const LegalPage = React.lazy(() => PageViews.then(module => ({ default: module.LegalPage })));

// --- VIEW TYPES ---
type ViewState = 
  | 'landing' | 'form' | 'results' 
  | 'guides' | 'article' | 'home_insurance' 
  | 'about' | 'contact' | 'faq' 
  | 'privacy' | 'terms' | 'cookies' | 'glossary';

// --- MOCK DATA ---
const INITIAL_ARTICLES: Article[] = [
  { id: '1', title: '10 Tips to Smash Your Insurance Premium', category: 'Money Saving', readTime: '4 min', author: 'Admin' },
  { id: '2', title: 'Everything You Need to Know About No Claims Bonus', category: 'Guides', readTime: '3 min', author: 'Admin' },
  { id: '3', title: 'New Driver? How to Get Affordable Cover', category: 'Young Drivers', readTime: '5 min', author: 'Admin' },
];

// --- OPTIMIZED COMPONENTS ---

const PageLoader = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center">
    <Loader2 className="w-10 h-10 text-green-500 animate-spin mb-4" />
    <p className="text-slate-400 text-sm font-medium animate-pulse">Loading content...</p>
  </div>
);

// Memoized AdUnit to prevent re-renders
export const AdUnit = memo(({ format, className, label = "Advertisement" }: { format: string, className?: string, label?: string }) => {
  const h = format === 'leaderboard' ? 'h-[90px]' : format === 'skyscraper' ? 'h-[600px]' : 'h-[250px]';
  const w = format === 'leaderboard' ? 'w-full max-w-[728px]' : format === 'skyscraper' ? 'w-full' : 'w-[300px]';
  return (
    <div className={`bg-slate-100 border border-slate-200 rounded-lg mx-auto relative overflow-hidden flex flex-col items-center justify-center group cursor-default ${h} ${w} ${className}`}>
      <div className="absolute top-0 right-0 bg-slate-200 text-[9px] text-slate-500 px-1.5 py-0.5 rounded-bl">Ad</div>
      <span className="text-slate-300 text-xs font-mono uppercase tracking-widest mb-1 font-bold">{label}</span>
    </div>
  );
});

// Memoized Header
const Header = memo(({ onViewChange, currentView }: { onViewChange: (v: ViewState) => void, currentView: ViewState }) => (
  <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm will-change-transform">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
      <div className="flex items-center cursor-pointer group" onClick={() => onViewChange('landing')}>
        <div className="bg-slate-900 p-2.5 rounded-xl mr-3 group-hover:bg-green-600 transition-colors">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <span className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">Insure<span className="text-green-600">Compare</span></span>
      </div>
      <nav className="hidden md:flex space-x-2">
        {[
          { label: 'Car Insurance', id: 'landing' },
          { label: 'Guides', id: 'guides' },
          { label: 'About', id: 'about' },
        ].map((item) => (
          <button 
            key={item.id}
            onClick={() => onViewChange(item.id as ViewState)}
            className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${currentView === item.id ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:bg-slate-50 hover:text-green-600'}`}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <div className="flex items-center space-x-3">
        <button onClick={() => onViewChange('form')} className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-full font-bold text-sm shadow-lg shadow-slate-900/20 flex items-center transition-all transform hover:-translate-y-0.5">
          Get Quotes <ArrowRight className="ml-1 w-4 h-4" />
        </button>
      </div>
    </div>
  </header>
));

// Memoized Footer
const Footer = memo(({ onViewChange, onOpenAdmin }: { onViewChange: (v: ViewState) => void, onOpenAdmin: () => void }) => (
  <footer className="bg-slate-950 text-slate-400 py-16 mt-auto border-t border-slate-800">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
      <div className="col-span-1 md:col-span-1">
        <div className="flex items-center mb-6 text-white">
           <Shield className="w-6 h-6 text-green-500 mr-2" />
           <span className="text-xl font-display font-bold">InsureCompare AI</span>
        </div>
        <p className="text-sm leading-relaxed text-slate-500 mb-6">Free, unbiased comparisons helping you save money. Powered by Google Gemini.</p>
      </div>
      <div>
        <h4 className="text-white font-display font-bold text-sm uppercase tracking-wider mb-6">Company</h4>
        <ul className="space-y-4 text-sm">
          <li><button onClick={() => onViewChange('about')} className="hover:text-white transition-colors">About Us</button></li>
          <li><button onClick={() => onViewChange('contact')} className="hover:text-white transition-colors">Contact</button></li>
          <li><button onClick={() => onViewChange('faq')} className="hover:text-white transition-colors">FAQ</button></li>
        </ul>
      </div>
      <div>
        <h4 className="text-white font-display font-bold text-sm uppercase tracking-wider mb-6">Resources</h4>
        <ul className="space-y-4 text-sm">
          <li><button onClick={() => onViewChange('guides')} className="hover:text-white transition-colors">Guides</button></li>
          <li><button onClick={() => onViewChange('glossary')} className="hover:text-white transition-colors">Glossary</button></li>
          <li><button onClick={() => onViewChange('privacy')} className="hover:text-white transition-colors">Privacy Policy</button></li>
        </ul>
      </div>
      <div>
        <button onClick={onOpenAdmin} className="text-slate-700 hover:text-slate-500 flex items-center gap-2 transition-colors mt-4 text-xs font-bold uppercase tracking-wider">
          <Lock className="w-3 h-3" /> Admin Login
        </button>
      </div>
    </div>
  </footer>
));

// Memoized QuoteCard
const QuoteCard = memo(({ quote, index, onTrackClick }: { quote: Quote; index: number; onTrackClick: (provider: string) => void }) => {
  const handleShare = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const shareData = {
      title: `Quote: ${quote.providerName}`,
      text: `I found a car insurance quote for $${quote.annualPrice}/year with ${quote.providerName} on InsureCompare AI.`,
      url: window.location.href,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      navigator.share(shareData).catch((error) => console.log('Error sharing', error));
    } else {
      alert(`Check out this quote:\n\nProvider: ${quote.providerName}\nPrice: $${quote.annualPrice}/year\n\nLink: ${window.location.href}`);
    }
  }, [quote]);

  return (
  <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 mb-6 flex flex-col md:flex-row overflow-visible group relative border border-slate-100 content-visibility-auto">
    {quote.dealTag && (
       <div className="absolute top-0 left-0 bg-red-500 text-white text-[10px] font-extrabold px-3 py-1.5 uppercase tracking-wider z-10 shadow-md rounded-br-lg">
         {quote.dealTag}
       </div>
    )}
    
    {/* Provider Logo */}
    <div className="w-full md:w-1/5 bg-slate-50 p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-100 rounded-t-2xl md:rounded-tr-none md:rounded-l-2xl">
      <div className="h-16 w-full flex items-center justify-center">
         <img src={quote.logoUrl} alt={quote.providerName} className="max-h-12 max-w-[80%] object-contain mix-blend-multiply grayscale group-hover:grayscale-0 transition-all opacity-80 group-hover:opacity-100" loading="lazy" />
      </div>
      <div className="flex items-center gap-1 mt-2">
        <span className="font-bold text-sm text-slate-900">{quote.defaqtoRating}</span>
        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
        <span className="text-[10px] text-slate-400 uppercase tracking-wide ml-1">Defaqto</span>
      </div>
    </div>

    {/* Features & Excess */}
    <div className="w-full md:w-2/5 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-100 relative">
      <div>
          <h3 className="font-display font-bold text-lg text-slate-900 mb-1 group-hover:text-green-600 transition-colors">{quote.providerName}</h3>
          <div className="h-0.5 w-8 bg-green-500 mb-4 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <ul className="space-y-3 mb-6">
            {quote.features.map((feat, i) => (
              <li key={i} className="flex items-start text-xs text-slate-600 font-semibold">
                <Check className="w-3.5 h-3.5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                {feat}
              </li>
            ))}
          </ul>
      </div>

      {/* Excess Information with Tooltip */}
      <div className="bg-slate-50 rounded-xl p-3 flex items-center justify-between border border-slate-100">
          <div className="group/tooltip relative flex items-center gap-2 cursor-help">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-dotted border-slate-300 hover:border-slate-400 transition-colors">Voluntary Excess</span>
              <Info className="w-3.5 h-3.5 text-slate-400 hover:text-blue-500 transition-colors" />
              
              {/* Tooltip Popover */}
              <div className="absolute bottom-full left-1/4 mb-2 w-56 bg-slate-800 text-white text-[11px] p-3 rounded-lg shadow-xl opacity-0 group-hover/tooltip:opacity-100 transition-all duration-200 pointer-events-none z-50 text-center leading-relaxed transform translate-y-2 group-hover/tooltip:translate-y-0 invisible group-hover/tooltip:visible">
                  The amount you pay towards a claim. Choosing a higher excess typically lowers your annual premium.
                  <div className="absolute top-full left-4 border-4 border-transparent border-t-slate-800"></div>
              </div>
          </div>
          <span className="font-display font-bold text-slate-900 text-lg">${quote.excess}</span>
      </div>
    </div>

    {/* Price & CTA */}
    <div className="w-full md:w-2/5 p-6 flex flex-col items-center justify-center bg-white md:bg-gradient-to-r from-transparent to-slate-50 rounded-b-2xl md:rounded-bl-none md:rounded-r-2xl">
      <div className="text-center mb-5">
        <div className="flex items-baseline justify-center gap-0.5 text-slate-900">
            <span className="text-2xl font-bold text-slate-400">$</span>
            <span className="text-5xl font-display font-black tracking-tighter">{quote.annualPrice}</span>
        </div>
        <div className="inline-block bg-green-100 text-green-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wide mt-2">
           Pay Annually
        </div>
        <div className="mt-3 text-xs text-slate-400 font-medium flex items-center gap-1 justify-center">
            <span>or pay</span>
            <span className="font-bold text-slate-700">${quote.monthlyPrice.toFixed(2)}</span>
            <span>monthly</span>
        </div>
      </div>
      <a 
        href={quote.link} 
        target="_blank" 
        rel="noopener noreferrer sponsored" 
        onClick={() => onTrackClick(quote.providerName)}
        className="w-full max-w-[220px] bg-green-600 hover:bg-green-500 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-green-600/20 hover:shadow-green-600/40 transition-all flex items-center justify-center text-sm uppercase tracking-wide transform hover:-translate-y-0.5"
      >
        View Deal <ExternalLink className="ml-2 w-4 h-4" />
      </a>
      <div className="mt-4 flex items-center justify-between w-full max-w-[220px] px-2">
         <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
            <p className="text-[10px] text-slate-400 font-medium">24h Lock</p>
         </div>
         <button 
            onClick={handleShare}
            className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-green-600 transition-colors uppercase tracking-wide group/share"
            title="Share this quote"
         >
            <Share2 className="w-3.5 h-3.5 group-hover/share:scale-110 transition-transform" /> 
            Share
         </button>
      </div>
    </div>
  </div>
)});

const AiAssistant = memo(({ onSearchLog }: { onSearchLog: (term: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hi! I\'m InsureBot. Ask me about "No Claims Bonus" or how to lower your premium.', timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(scrollToBottom, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    // Log real user search
    onSearchLog(input);

    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const history = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
    const responseText = await getInsuranceAdvice(input, history);
    
    setMessages(prev => [...prev, { role: 'model', text: responseText, timestamp: Date.now() }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end font-sans">
      {isOpen && (
        <div className="bg-white rounded-2xl shadow-2xl w-80 sm:w-96 h-[500px] flex flex-col border border-slate-200 mb-4 animate-fadeIn overflow-hidden ring-1 ring-black/5">
          <div className="bg-slate-900 p-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-green-500/20 p-1.5 rounded-lg">
                <Zap className="w-4 h-4 text-green-400" />
              </div>
              <div>
                 <div className="font-bold text-white text-sm">InsureBot AI</div>
                 <div className="text-[10px] text-green-400 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Online</div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 scrollbar-hide">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-slate-100 text-slate-800 rounded-bl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div className="p-3 bg-white border-t border-slate-100">
            <div className="flex gap-2">
              <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type a message..."
                className="flex-1 bg-slate-100 border-0 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 font-medium"
              />
              <button onClick={handleSend} disabled={isLoading || !input.trim()} className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition-all shadow-sm">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
      <button onClick={() => setIsOpen(!isOpen)} className="bg-slate-900 hover:bg-slate-800 text-white p-4 rounded-full shadow-2xl shadow-slate-900/40 transition-all transform hover:scale-105 flex items-center gap-3 group border border-slate-700">
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6 text-green-400" />}
      </button>
    </div>
  );
});

// --- MAIN APP COMPONENT ---

export default function App() {
  const [view, setView] = useState<ViewState>('landing');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [sortBy, setSortBy] = useState<string>('price_low');
  
  // --- REAL ANALYTICS STATE ---
  const [stats, setStats] = useState<Stats>({
      visitors: 142, // Start with baseline
      affiliateClicks: 12,
      totalRevenue: 144,
      providerClicks: { 'Admiral': 5, 'Aviva': 3 }
  });
  
  const [searchLogs, setSearchLogs] = useState<UserInsight[]>([]);

  // Increment Visitor on Mount
  useEffect(() => {
    setStats(prev => ({ ...prev, visitors: prev.visitors + 1 }));
  }, []);

  useEffect(() => {
    const loadAiContent = async () => {
        const fetchedDeals = await generateDailyDeals();
        // If deals state is empty (no manual deals yet), load AI deals
        setDeals(prev => {
            if(prev.length === 0 && fetchedDeals.length > 0) {
                return fetchedDeals;
            }
            return prev;
        });
        
        if(fetchedDeals.length > 0) {
            const topDeal = fetchedDeals[0];
            const newArticle: Article = {
                id: `auto-${Date.now()}`,
                title: `Why ${topDeal.provider} is the Best Deal Today`,
                category: 'Daily Pick',
                readTime: '2 min',
                isGenerated: true,
                author: 'AI'
            };
            setArticles(prev => [newArticle, ...prev]);
        }
    };
    loadAiContent();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  // --- HANDLERS (Callback optimized) ---

  const handleTrackClick = useCallback((provider: string) => {
      setStats(prev => {
          const currentClicks = prev.providerClicks[provider] || 0;
          return {
              ...prev,
              affiliateClicks: prev.affiliateClicks + 1,
              totalRevenue: prev.totalRevenue + 12.50, // Approx $12.50 CPA
              providerClicks: { ...prev.providerClicks, [provider]: currentClicks + 1 }
          };
      });
  }, []);

  const handleSearchLog = useCallback((term: string) => {
      const newLog: UserInsight = {
          term,
          count: 1,
          category: term.toLowerCase().includes('car') ? 'vehicle' : 'intent',
          timestamp: Date.now()
      };
      setSearchLogs(prev => [newLog, ...prev]);
  }, []);

  const handleAddDeal = useCallback((newDeal: Deal) => {
      setDeals(prev => [newDeal, ...prev]);
  }, []);

  const handleAddArticle = useCallback((newArticle: Article) => {
      setArticles(prev => [newArticle, ...prev]);
  }, []);

  const handleGenerateQuotes = useCallback((data: FormData) => {
    setIsGenerating(true);
    setView('results');
    setTimeout(() => {
      const dummyQuotes: Quote[] = [
        { id: '1', providerName: 'SwiftCover', logoUrl: 'https://logo.clearbit.com/swiftcover.com', annualPrice: 450, monthlyPrice: 42.50, features: ['Courtesy Car included', 'Windscreen cover', '24/7 Helpline'], defaqtoRating: 5, excess: 250, link: '#', dealTag: 'LOWEST PRICE' },
        { id: '2', providerName: 'Admiral', logoUrl: 'https://logo.clearbit.com/admiral.com', annualPrice: 485, monthlyPrice: 45.10, features: ['Multi-car discount', 'European cover (90 days)'], defaqtoRating: 5, excess: 350, link: '#' },
        { id: '3', providerName: 'Hastings Direct', logoUrl: 'https://logo.clearbit.com/hastingsdirect.com', annualPrice: 520, monthlyPrice: 48.20, features: ['Uninsured Driver Promise', 'Vandalism cover'], defaqtoRating: 4, excess: 300, link: '#' }
      ];
      setQuotes(dummyQuotes.sort((a, b) => a.annualPrice - b.annualPrice));
      setIsGenerating(false);
    }, 2000);
  }, []);

  // Helper to sort quotes based on selection
  const getSortedQuotes = () => {
    const sorted = [...quotes];
    switch (sortBy) {
      case 'price_low':
        return sorted.sort((a, b) => a.annualPrice - b.annualPrice);
      case 'rating_high':
        return sorted.sort((a, b) => b.defaqtoRating - a.defaqtoRating);
      case 'features_most':
        return sorted.sort((a, b) => b.features.length - a.features.length);
      default:
        return sorted;
    }
  };

  // Meta data logic
  const getPageMeta = (v: ViewState) => {
    switch(v) {
      case 'landing': return { title: 'InsureCompare AI | Smart Car Insurance Comparison', description: 'Save up to $280 on car insurance. Compare 100+ UK providers with our AI-powered tool.', type: 'website' as const };
      case 'results': return { title: 'Your Quotes | InsureCompare AI', description: 'View your personalized quotes.', type: 'product' as const };
      case 'form': return { title: 'Get a Quote | InsureCompare AI', description: '3 minute quote form.', type: 'website' as const };
      default: return { title: 'InsureCompare AI', description: 'Smart Insurance Comparison', type: 'website' as const };
    }
  };
  const meta = getPageMeta(view);

  // Calculate Offer Schema for Results Page
  const offersSchema = useMemo(() => {
      if (view !== 'results' || quotes.length === 0) return null;
      
      const lowPrice = Math.min(...quotes.map(q => q.annualPrice));
      const highPrice = Math.max(...quotes.map(q => q.annualPrice));

      return {
          "@type": "Product",
          "name": "Car Insurance Comparison",
          "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": "4.8",
              "reviewCount": "1245"
          },
          "offers": {
              "@type": "AggregateOffer",
              "lowPrice": lowPrice,
              "highPrice": highPrice,
              "priceCurrency": "USD",
              "offerCount": quotes.length
          }
      };
  }, [view, quotes]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900">
      {/* Dynamic SEO Head with Schema Injection */}
      <SeoHead 
        title={meta.title} 
        description={meta.description} 
        type={meta.type} 
        schemaData={offersSchema} // Inject AggregateOffer when on results page
      />
      
      <Suspense fallback={null}>
        {showAdmin && (
            <AdminDashboard 
            isOpen={showAdmin} 
            onClose={() => setShowAdmin(false)} 
            routes={['/', '/about', '/contact']} 
            onAddDeal={handleAddDeal}
            onAddArticle={handleAddArticle}
            realStats={stats}
            userInsights={searchLogs}
            />
        )}
      </Suspense>

      <Header onViewChange={setView} currentView={view} />

      <main className="flex-grow">
        <Suspense fallback={<PageLoader />}>
            {view === 'landing' && <LandingPage onStartQuote={() => setView('form')} deals={deals} onReadDeal={(d) => {
            const article: Article = { id: 'd', title: `Review: ${d.provider}`, category: 'Deal', readTime: '2 min' };
            setSelectedArticle(article);
            setView('article');
            }} />}
            
            {view === 'about' && <AboutPage onStartQuote={() => setView('form')} go={setView} />}
            {view === 'contact' && <ContactPage />}
            {view === 'faq' && <FAQPage go={setView} />}
            {view === 'glossary' && <GlossaryPage go={setView} />}
            {view === 'guides' && <GuidesPage articles={articles} onReadArticle={(a) => { setSelectedArticle(a); setView('article'); }} />}
            {view === 'privacy' && <LegalPage type="privacy" />}
            
            {view === 'article' && selectedArticle && <ArticleView article={selectedArticle} onBack={() => setView('guides')} onStartQuote={() => setView('form')} />}
            
            {view === 'form' && (
            <div className="bg-slate-50 py-16 min-h-[calc(100vh-80px)]">
                <div className="max-w-7xl mx-auto px-4">
                <QuoteForm onSubmit={handleGenerateQuotes} />
                </div>
            </div>
            )}
        </Suspense>

        {view === 'results' && (
          <div className="bg-slate-50 py-10 min-h-screen">
             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
                 {!isGenerating && <AdUnit format="leaderboard" />}
             </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {isGenerating ? (
                <div className="flex flex-col items-center justify-center pt-32">
                  <div className="relative">
                    <div className="w-24 h-24 border-4 border-slate-200 rounded-full"></div>
                    <div className="w-24 h-24 border-4 border-green-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                         <Shield className="w-8 h-8 text-green-500 animate-pulse" />
                    </div>
                  </div>
                  <h2 className="text-2xl font-display font-bold text-slate-900 mt-8 animate-pulse">Negotiating prices...</h2>
                  <p className="text-slate-400 mt-2">Talking to 100+ providers</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
                  <div className="hidden lg:block lg:col-span-3 space-y-6">
                     <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-28">
                       <h3 className="font-display font-bold text-slate-900 mb-4 border-b border-slate-100 pb-4">Your Quote</h3>
                       <div className="text-sm text-slate-500 space-y-2 mb-6">
                           <div className="flex justify-between"><span>Vehicle</span> <span className="font-bold text-slate-900">VW Golf</span></div>
                           <div className="flex justify-between"><span>Age</span> <span className="font-bold text-slate-900">30</span></div>
                           <div className="flex justify-between"><span>Cover</span> <span className="font-bold text-slate-900">Comp</span></div>
                       </div>
                       <button onClick={() => setView('form')} className="w-full text-slate-600 border-2 border-slate-200 rounded-xl py-3 text-xs font-bold hover:bg-slate-50 transition-colors">Edit Details</button>
                     </div>
                     <div className="sticky top-[400px]"><AdUnit format="skyscraper" /></div>
                  </div>
                  
                  <div className="lg:col-span-9">
                     <div className="flex justify-between items-center mb-6 px-2">
                        <h2 className="text-xl font-bold text-slate-900">We found <span className="text-green-600">{quotes.length} results</span></h2>
                        <select 
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value)}
                          className="bg-white border border-slate-200 text-sm rounded-lg px-3 py-2 font-medium outline-none focus:ring-2 focus:ring-green-500"
                        >
                          <option value="price_low">Lowest Price</option>
                          <option value="rating_high">Highest Rated</option>
                          <option value="features_most">Best Features</option>
                        </select>
                     </div>
                    <div className="space-y-4">
                       {getSortedQuotes().map((quote, idx) => (
                          <React.Fragment key={quote.id}>
                            <QuoteCard quote={quote} index={idx} onTrackClick={handleTrackClick} />
                            {idx === 1 && <AdUnit format="native" className="my-8" label="Sponsored Link" />}
                          </React.Fragment>
                       ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      
      <Footer onViewChange={setView} onOpenAdmin={() => setShowAdmin(true)} />
      <AiAssistant onSearchLog={handleSearchLog} />
    </div>
  );
}
