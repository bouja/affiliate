import React, { useEffect, useState } from 'react';
import { generateSeoAssets } from '../services/geminiService';
import { Copy, Check, X, Server, FileText } from 'lucide-react';

interface SeoDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  routes: string[];
}

const SeoDashboard: React.FC<SeoDashboardProps> = ({ isOpen, onClose, routes }) => {
  const [sitemap, setSitemap] = useState<string>('Generating AI Sitemap...');
  const [robots, setRobots] = useState<string>('Generating AI Robots.txt...');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadSeo();
    }
  }, [isOpen]);

  const loadSeo = async () => {
    setLoading(true);
    const data = await generateSeoAssets(routes);
    setSitemap(data.sitemap);
    setRobots(data.robots);
    setLoading(false);
  };

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-700 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-700 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Server className="text-green-500" /> AI SEO Manager
            </h2>
            <p className="text-gray-400 text-sm mt-1">Generated dynamic assets for Google Search Console</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Robots.txt */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-green-400 font-mono text-sm font-bold flex items-center gap-2">
                <FileText className="w-4 h-4" /> robots.txt
              </label>
              <button 
                onClick={() => handleCopy(robots, 'robots')}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded border border-slate-600 flex items-center gap-2 transition-all"
              >
                {copied === 'robots' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                {copied === 'robots' ? 'Copied' : 'Copy Code'}
              </button>
            </div>
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs text-gray-300 overflow-x-auto whitespace-pre">
              {loading ? "AI is writing permissions..." : robots}
            </div>
          </div>

          {/* Sitemap.xml */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-blue-400 font-mono text-sm font-bold flex items-center gap-2">
                <Server className="w-4 h-4" /> sitemap.xml
              </label>
               <button 
                onClick={() => handleCopy(sitemap, 'sitemap')}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded border border-slate-600 flex items-center gap-2 transition-all"
              >
                {copied === 'sitemap' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                {copied === 'sitemap' ? 'Copied' : 'Copy Code'}
              </button>
            </div>
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs text-yellow-100/80 overflow-x-auto whitespace-pre">
              {loading ? "AI is mapping site structure..." : sitemap}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-700 bg-slate-800/50 rounded-b-2xl">
           <p className="text-xs text-gray-500 text-center">
             Copy these contents into files named <code>robots.txt</code> and <code>sitemap.xml</code> and upload them to your server root folder (public_html).
           </p>
        </div>

      </div>
    </div>
  );
};

export default SeoDashboard;