
import React, { useState, useEffect, memo, useMemo } from 'react';
import { 
  Shield, Star, Zap, Users, ArrowRight, TrendingUp, 
  BookOpen, Mail, MapPin, Send, ChevronDown, CheckCircle, PlayCircle
} from 'lucide-react';
import { Deal, Article } from '../types';
import { generateArticleContent } from '../services/geminiService';
import SeoHead from './SeoHead';

// Helper to reuse AdUnit style placeholders in page views
const AdPlaceholder = memo(({ type, className }: { type: string, className?: string }) => (
  <div className={`bg-slate-100 border border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400 text-xs uppercase tracking-widest py-4 min-h-[100px] relative overflow-hidden ${className}`}>
    <div className="absolute top-0 right-0 bg-slate-200 px-2 py-0.5 text-[9px] text-slate-500 rounded-bl">Ad</div>
    <span className="font-bold">{type}</span>
  </div>
));

// --- LANDING PAGE ---
export const LandingPage = ({ onStartQuote, deals, onReadDeal }: { onStartQuote: () => void, deals: Deal[], onReadDeal: (d: Deal) => void }) => (
  <>
    <section className="relative bg-white overflow-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-green-50 rounded-full blur-3xl opacity-50 pointer-events-none will-change-transform"></div>
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[500px] h-[500px] bg-blue-50 rounded-full blur-3xl opacity-50 pointer-events-none will-change-transform"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 lg:pt-32 lg:pb-32 text-center">
        
        <div className="inline-flex items-center gap-2 bg-white border border-green-100 shadow-sm rounded-full px-4 py-1.5 text-green-700 text-sm font-bold mb-8 animate-fadeIn hover:shadow-md transition-shadow cursor-default">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Live Market Rates
        </div>

        <h1 className="font-display text-5xl lg:text-7xl font-extrabold text-slate-900 mb-6 leading-[1.1] tracking-tight max-w-4xl mx-auto">
          Car insurance made <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500">intelligent.</span>
        </h1>
        
        <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
          Our AI analyzes 100+ UK providers in seconds to find hidden savings others miss. No spam, just results.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <button 
              onClick={onStartQuote}
              className="h-14 px-8 bg-green-600 hover:bg-green-500 text-white font-bold text-lg rounded-full shadow-xl shadow-green-600/20 transition-all transform hover:-translate-y-1 flex items-center"
            >
              Compare Quotes Now <ArrowRight className="ml-2 w-5 h-5" />
            </button>
            <p className="text-sm text-slate-400 font-medium">Takes only 3 minutes</p>
        </div>

        {/* Trust Bar (Simulated Logos) */}
        <div className="border-t border-slate-100 pt-12">
           <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6">Comparing quotes from top providers</p>
           <div className="flex flex-wrap justify-center gap-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
              {['Admiral', 'Hastings', 'Aviva', 'Churchill', 'DirectLine', 'AXA'].map(brand => (
                 <div key={brand} className="text-xl font-black text-slate-800 font-display">{brand}</div>
              ))}
           </div>
        </div>
      </div>
    </section>

    {/* Mid-Page Ad Slot */}
    <div className="max-w-7xl mx-auto px-4 py-8">
       <AdPlaceholder type="Leaderboard Advertisement" className="h-[90px] w-full max-w-[728px] mx-auto" />
    </div>

    {/* AI Hot Deals Section */}
    <section className="bg-slate-50 py-20 relative">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
                <h2 className="font-display text-3xl font-bold text-slate-900 mb-2">Today's Hot Deals</h2>
                <p className="text-slate-500">Hand-picked offers available right now.</p>
            </div>
            <button onClick={onStartQuote} className="text-green-600 font-bold hover:text-green-700 flex items-center">See all deals <ArrowRight className="w-4 h-4 ml-1"/></button>
        </div>

        {deals.length === 0 ? (
           <div className="grid md:grid-cols-3 gap-6">
              {[1,2,3].map(i => (
                <div key={i} className="h-64 bg-white rounded-2xl animate-pulse"></div>
              ))}
           </div>
        ) : (
           <div className="grid md:grid-cols-3 gap-6">
             {deals.map((deal, idx) => (
               <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 flex flex-col h-full group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-red-50 text-red-600 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wide">
                       {deal.deadline}
                    </div>
                    <Shield className="w-5 h-5 text-slate-300 group-hover:text-green-500 transition-colors" />
                  </div>
                  
                  <h3 className="font-display font-bold text-xl text-slate-900 mb-1">{deal.provider}</h3>
                  <div className="flex items-baseline gap-1 mb-4">
                      <span className="text-4xl font-black text-slate-900 tracking-tight">{deal.price}</span>
                      {deal.price.toLowerCase().includes('/mo') || deal.price.toLowerCase().includes('year') ? null : <span className="text-sm text-slate-400 font-medium">/mo</span>}
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl mb-6 flex-grow">
                    <div className="flex gap-3">
                       <div className="mt-0.5 bg-blue-100 p-1 rounded-full h-fit"><Zap className="w-3 h-3 text-blue-600" /></div>
                       <p className="text-sm text-slate-600 leading-snug font-medium">{deal.aiReason}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-auto">
                    <button onClick={() => onReadDeal(deal)} className="w-full py-3 rounded-xl font-bold text-sm text-slate-500 hover:bg-slate-50 transition-colors">Details</button>
                    <a href={deal.link} target="_blank" rel="noopener noreferrer sponsored" className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10 flex items-center justify-center">
                      Get Deal
                    </a>
                  </div>
               </div>
             ))}
           </div>
        )}
      </div>
    </section>
    
    {/* Value Props */}
    <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-3 gap-12">
        {[
            {icon: Zap, title: "Lightning Fast", text: "Direct API connection means you get results in milliseconds, not minutes."}, 
            {icon: Shield, title: "Truly Unbiased", text: "We don't favor insurers. Our AI ranks purely on value and coverage quality."}, 
            {icon: Users, title: "Hybrid Support", text: "Get the speed of AI with the empathy of human support when you need it."}
        ].map((item, i) => (
           <div key={i} className="text-center px-4 group">
              <div className="w-16 h-16 mx-auto bg-white rounded-2xl shadow-lg shadow-slate-100 border border-slate-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <item.icon className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
              <p className="text-slate-500 leading-relaxed">{item.text}</p>
           </div>
        ))}
      </div>
    </section>
    
    {/* Bottom Ad */}
    <div className="max-w-7xl mx-auto px-4 pb-20">
       <AdPlaceholder type="Bottom Banner Ad" className="h-[250px] w-full" />
    </div>
  </>
);

// --- ARTICLE VIEW ---
export const ArticleView = ({ article, onBack, onStartQuote }: { article: Article, onBack: () => void, onStartQuote: () => void }) => {
  const [content, setContent] = useState<Article['content'] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      const data = await generateArticleContent(article.title);
      setContent(data);
      setLoading(false);
    };
    fetchContent();
  }, [article]);

  // Article Schema for Rich Snippets
  const articleSchema = useMemo(() => ({
      "@type": "Article",
      "headline": article.title,
      "author": {
          "@type": "Person",
          "name": "InsureCompare Editor"
      },
      "datePublished": new Date().toISOString(),
      "image": "https://via.placeholder.com/1200x600?text=Insurance+Guide" // Placeholder for Visual Search
  }), [article]);

  return (
    <div className="bg-white min-h-screen pb-20 animate-fadeIn">
      <SeoHead title={article.title} description={`Read our comprehensive guide on ${article.title}`} type="article" schemaData={articleSchema} />
      
      {/* Hero Header for Article */}
      <div className="relative bg-slate-900 text-white py-24 overflow-hidden">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-green-900/40 via-slate-900 to-slate-900"></div>
         <div className="relative max-w-3xl mx-auto px-4 text-center">
            <div className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/10 text-xs font-bold mb-6 tracking-wider uppercase">
                {article.category}
            </div>
            <h1 className="font-display text-3xl md:text-5xl font-bold mb-6 leading-tight">{article.title}</h1>
            <div className="flex items-center justify-center gap-4 text-sm text-slate-400">
                <span>{article.readTime} Read</span>
                <span className="w-1 h-1 bg-slate-500 rounded-full"></span>
                <span>Updated Today</span>
            </div>
         </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-12 relative z-10">
        <button onClick={onBack} className="absolute -top-16 left-4 text-white/60 hover:text-white flex items-center text-sm transition-colors font-medium">
            <ArrowRight className="w-4 h-4 mr-2 rotate-180" /> Back to Guides
        </button>

        <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200/50 p-8 md:p-12 border border-slate-100">
          {loading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-4 bg-slate-100 rounded w-3/4"></div>
              <div className="h-4 bg-slate-100 rounded w-full"></div>
              <div className="h-64 bg-slate-50 rounded-xl mt-8"></div>
            </div>
          ) : content ? (
            <div className="prose prose-lg prose-slate max-w-none">
              <p className="text-xl text-slate-600 leading-relaxed mb-10 font-medium">
                {content.intro}
              </p>
              
              {/* VISUAL E-E-A-T: Video Section */}
              <div className="my-10 bg-slate-900 rounded-xl overflow-hidden shadow-lg relative group cursor-pointer aspect-video flex items-center justify-center">
                 <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors"></div>
                 <div className="relative z-10 text-center text-white">
                     <PlayCircle className="w-16 h-16 mx-auto mb-2 text-green-500 opacity-90 group-hover:scale-110 transition-transform" />
                     <div className="font-bold text-lg">Watch: Expert Breakdown</div>
                     <div className="text-sm text-slate-300">Learn more about {article.title} in 2 mins</div>
                 </div>
                 {/* In production, this would be a YouTube iframe or <video> tag */}
              </div>

              <AdPlaceholder type="In-Content Ad" className="my-10" />

              {content.sections.map((section, idx) => (
                <div key={idx} className="mb-10">
                  <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">{section.heading}</h2>
                  <p className="text-slate-600 leading-relaxed text-base">
                    {section.body}
                  </p>
                </div>
              ))}

              <div className="bg-slate-900 rounded-2xl p-8 mt-12 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-green-500 rounded-full blur-3xl opacity-20 pointer-events-none -mr-16 -mt-16"></div>
                <h3 className="font-display text-2xl font-bold text-white mb-4 relative z-10">Ready to stop overpaying?</h3>
                <p className="text-slate-300 mb-8 relative z-10 max-w-md mx-auto">{content.conclusion}</p>
                <button 
                  onClick={onStartQuote}
                  className="relative z-10 bg-green-500 text-slate-900 font-bold text-lg px-10 py-4 rounded-full shadow-lg hover:bg-green-400 transition-all transform hover:-translate-y-1"
                >
                  Compare Quotes
                </button>
              </div>
            </div>
          ) : (
             <div className="text-center text-red-500">Error loading content. Please try again.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- TRUST & CONTENT PAGES ---

export const AboutPage = ({ onStartQuote, go }: { onStartQuote: () => void, go: (v: any) => void }) => {
    const orgSchema = {
        "@type": "Organization",
        "name": "InsureCompare AI",
        "url": "https://www.insurecompare.ai",
        "sameAs": [
            "https://www.facebook.com/insurecompare",
            "https://twitter.com/insurecompare",
            "https://www.linkedin.com/company/insurecompare"
        ]
    };

    return (
    <div className="bg-white min-h-screen pb-16 animate-fadeIn">
      <SeoHead title="About Us | InsureCompare AI" description="Learn about our AI-driven mission to lower insurance costs." type="website" schemaData={orgSchema} />
      <div className="bg-slate-50 py-24 text-center px-4 border-b border-slate-200">
        <h1 className="font-display text-4xl md:text-6xl font-black text-slate-900 mb-6">About Us</h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto">
          We are building the future of unbiased insurance comparison using Artificial Intelligence.
        </p>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="prose prose-lg prose-slate mx-auto">
            <h3>Our Mission</h3>
            <p>Founded in 2024, InsureCompare AI was built on a simple premise: car insurance is too complicated. Our mission is to use Generative AI to analyze policy fine print in real-time.</p>
            
            <AdPlaceholder type="In-Article Ad" className="my-8" />

            <div className="grid md:grid-cols-3 gap-6 not-prose my-12">
              <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  <div className="text-3xl font-black text-green-600 mb-2">100+</div>
                  <div className="text-sm font-bold text-slate-900">Providers Compared</div>
              </div>
              <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  <div className="text-3xl font-black text-blue-600 mb-2">2.5m</div>
                  <div className="text-sm font-bold text-slate-900">Quotes Generated</div>
              </div>
              <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  <div className="text-3xl font-black text-yellow-500 mb-2">£280</div>
                  <div className="text-sm font-bold text-slate-900">Avg. Saving</div>
              </div>
            </div>
            
            <h3>Affiliate Disclosure</h3>
            <p>We are an independent comparison service free for you to use. We receive a commission from insurance providers when you purchase a policy. This does not affect the price you pay.</p>
        </div>
      </div>
    </div>
  );
};

export const FAQPage = ({ go }: { go: (v: any) => void }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  
  // Defined outside to be used in both render and schema
  const faqs = useMemo(() => [
    { q: "How does InsureCompare AI find the cheapest car insurance?", a: "We connect directly to the underwriting systems of over 100 UK insurance providers via API. Our AI algorithms then sort these results not just by price, but by 'value score', ensuring you don't sacrifice cover for cost." },
    { q: "Is this service really free?", a: "Yes, InsureCompare AI is 100% free for consumers. We earn a small fee from insurers when you buy a policy, but this never affects your premium." },
    { q: "Can I get car insurance with no deposit?", a: "Yes. Many insurers offer 'low deposit' options. Check our guides for details." },
    { q: "What is 'Voluntary Excess'?", a: "This is the amount you agree to pay towards a claim in addition to the compulsory excess. Choosing a higher voluntary excess can lower your annual premium significantly." },
  ], []);

  // Dynamic FAQ Schema
  const faqSchema = useMemo(() => ({
      "@type": "FAQPage",
      "mainEntity": faqs.map(faq => ({
          "@type": "Question",
          "name": faq.q,
          "acceptedAnswer": {
              "@type": "Answer",
              "text": faq.a
          }
      }))
  }), [faqs]);

  return (
    <div className="bg-white min-h-screen py-20 animate-fadeIn">
      <SeoHead title="Frequently Asked Questions | InsureCompare AI" description="Common questions about car insurance, excess, and savings." type="website" schemaData={faqSchema} />
      
      <div className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-16">
           <h1 className="font-display text-4xl font-bold text-slate-900 mb-4">Common Questions</h1>
           <p className="text-slate-500 text-lg">Everything you need to know about the product.</p>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="border border-slate-200 rounded-2xl bg-slate-50/50 hover:bg-white hover:shadow-md transition-all duration-300 overflow-hidden">
              <button 
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full flex justify-between items-center p-6 text-left focus:outline-none"
              >
                <span className="font-bold text-slate-900 pr-8">{faq.q}</span>
                <div className={`w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center transition-transform duration-300 ${openIndex === idx ? 'rotate-180' : ''}`}>
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                </div>
              </button>
              {openIndex === idx && (
                <div className="px-6 pb-8 text-slate-600 leading-relaxed animate-fadeIn max-w-2xl">
                   {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const GlossaryPage = ({ go }: { go: (v: any) => void }) => {
  const terms = [
    { t: "Act of God", d: "An event not caused by human intervention, such as a storm or flood." },
    { t: "Black Box", d: "A device fitted to your car to monitor driving. Good for young drivers." },
    { t: "Comprehensive", d: "The highest level of cover. Pays out even if the accident was your fault." },
    { t: "Excess", d: "The amount you must pay towards a claim." },
  ];

  return (
    <div className="bg-slate-50 min-h-screen py-20 animate-fadeIn">
      <SeoHead title="Insurance Glossary | A-Z Terms" description="Understand complex insurance terms simply." type="website" />
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="font-display text-4xl font-bold text-slate-900 mb-12 text-center">Insurance Glossary</h1>
        <div className="grid md:grid-cols-2 gap-6">
          {terms.map((item, i) => (
            <div key={i} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-all border border-slate-100">
              <h3 className="font-display font-bold text-xl text-slate-900 mb-3">{item.t}</h3>
              <p className="text-slate-500 leading-relaxed">{item.d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const LegalPage = ({ type }: { type: 'privacy' | 'terms' | 'cookies' }) => {
  return (
    <div className="bg-white min-h-screen py-20 animate-fadeIn">
      <SeoHead title={`${type.charAt(0).toUpperCase() + type.slice(1)} Policy`} description="Legal information." type="website" />
      <div className="max-w-3xl mx-auto px-4">
        <h1 className="font-display text-3xl font-bold text-slate-900 mb-8 pb-4 border-b border-slate-100 capitalize">{type} Policy</h1>
        <div className="prose prose-slate max-w-none">
            <p>This is a placeholder for the full {type} legal text. In a production environment, this would contain the full compliant text.</p>
        </div>
      </div>
    </div>
  );
};

export const ContactPage = () => (
  <div className="bg-white min-h-screen py-20 animate-fadeIn">
    <SeoHead title="Contact Us | InsureCompare AI" description="Get in touch with our support team." type="website" />
    <div className="max-w-4xl mx-auto px-4">
      <div className="text-center mb-16">
        <h1 className="font-display text-4xl font-bold text-slate-900 mb-4">Get in touch</h1>
        <p className="text-slate-500 text-lg">We'd love to hear from you.</p>
      </div>
      
      <div className="bg-slate-50 rounded-3xl p-8 md:p-12 border border-slate-100">
           <form className="space-y-6 max-w-2xl mx-auto">
              <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Name</label>
                    <input type="text" className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all" placeholder="John Doe" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email</label>
                    <input type="email" className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all" placeholder="john@example.com" />
                </div>
              </div>
              <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Message</label>
                    <textarea className="w-full p-4 bg-white border border-slate-200 rounded-xl h-32 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all resize-none" placeholder="How can we help?"></textarea>
              </div>
              <button className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10">
                Send Message
              </button>
           </form>
      </div>
    </div>
  </div>
);

export const GuidesPage = ({ articles, onReadArticle }: { articles: Article[], onReadArticle: (article: Article) => void }) => (
  <div className="bg-slate-50 min-h-screen py-20">
    <SeoHead title="Insurance Guides & News" description="Latest money saving tips for UK drivers." type="website" />
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-end mb-12">
        <div>
             <h1 className="font-display text-4xl font-bold text-slate-900 mb-4">Guides & Resources</h1>
             <p className="text-slate-500">Latest news and saving tips.</p>
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles.map((article) => (
          <div 
            key={article.id}
            onClick={() => onReadArticle(article)}
            className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden cursor-pointer hover:shadow-xl transition-all hover:-translate-y-2 group h-full flex flex-col"
          >
            <div className="h-52 bg-slate-200 relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-tr from-slate-800 to-slate-600 group-hover:scale-105 transition-transform duration-700"></div>
               <div className="absolute bottom-4 left-4">
                   <span className="bg-white/20 backdrop-blur border border-white/20 text-white px-3 py-1 rounded-full text-xs font-bold tracking-wide">{article.category}</span>
               </div>
            </div>
            <div className="p-8 flex flex-col flex-grow">
              <h3 className="font-display font-bold text-xl text-slate-900 mb-3 leading-snug group-hover:text-green-600 transition-colors">
                {article.title}
              </h3>
              <div className="mt-auto pt-6 flex items-center text-slate-400 text-sm font-medium">
                 <BookOpen className="w-4 h-4 mr-2" /> {article.readTime} read
                 <ArrowRight className="w-4 h-4 ml-auto text-green-600 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-12">
         <AdPlaceholder type="Leaderboard Ad" className="h-[90px]" />
      </div>
    </div>
  </div>
);
