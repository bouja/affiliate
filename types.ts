
export interface Quote {
  id: string;
  providerName: string;
  logoUrl: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  defaqtoRating: number; // 1-5 stars
  excess: number;
  link: string;
  dealTag?: string; // e.g., "Exclusive", "Best Value"
}

export interface FormData {
  carReg: string;
  usage: string;
  estimatedValue: number;
  driverAge: number;
  licenseYears: number;
  hasNoClaims: boolean;
  coverageType: 'comprehensive' | 'third-party' | 'third-party-fire-theft';
  startDate: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Article {
  id: string;
  title: string;
  category: string;
  readTime: string;
  content?: {
    intro: string;
    sections: { heading: string; body: string }[];
    conclusion: string;
  };
  isGenerated?: boolean;
  author?: string; // 'AI' or 'Admin'
}

export interface Deal {
  provider: string;
  price: string;
  saving: string;
  deadline: string;
  aiReason: string; // AI explanation why this is good
  link: string;
}

export interface Stats {
  visitors: number;
  affiliateClicks: number;
  totalRevenue: number;
  providerClicks: Record<string, number>;
}

export interface AffiliateStat {
  provider: string;
  clicks: number;
  conversionRate: number;
  estimatedEarnings: number;
  trend: 'up' | 'down' | 'stable';
}

export interface SeoAuditResult {
  score: number;
  issues: {
    severity: 'critical' | 'warning' | 'good';
    message: string;
    element?: string;
  }[];
  metrics: {
    titleLength: number;
    descLength: number;
    h1Count: number;
    loadTime: number;
  };
}

export interface UserInsight {
  term: string;
  count: number;
  category: 'vehicle' | 'intent' | 'competitor';
  timestamp: number;
}
