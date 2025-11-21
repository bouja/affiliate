
import React, { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  type?: string; 
  schemaData?: any;
}

const SeoHead: React.FC<SeoHeadProps> = ({ title, description, type = 'WebSite', schemaData }) => {
  useEffect(() => {
    // 1. Update Title & Meta Description
    document.title = title;
    
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    // 2. Inject JSON-LD Structure Data (The "Secret Sauce" for Ranking)
    let script = document.querySelector('#json-ld-schema');
    if (!script) {
      script = document.createElement('script');
      script.id = 'json-ld-schema';
      script.setAttribute('type', 'application/ld+json');
      document.head.appendChild(script);
    }

    const baseSchema = {
      "@context": "https://schema.org",
      "@type": type,
      "name": "InsureCompare AI",
      "url": window.location.href,
      "description": description,
      "publisher": {
        "@type": "Organization",
        "name": "InsureCompare AI",
        "logo": {
          "@type": "ImageObject",
          "url": "https://logo.clearbit.com/google.com" 
        }
      }
    };

    // Allow schemaData to merge with or extend the base schema
    // If schemaData provides a specific @type, it will override the base type
    const finalSchema = schemaData ? { ...baseSchema, ...schemaData } : baseSchema;
    
    script.textContent = JSON.stringify(finalSchema);

  }, [title, description, type, schemaData]);

  return null;
};

export default SeoHead;
