import React, { useState, useEffect, useRef } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';
import mermaid from 'mermaid';
import useIsMobile from '@/app/hooks/useIsMobile';

const getRawText = (node) => {
  if (!node) return '';
  if (node.type === 'text') return node.value;
  if (node.children) return node.children.map(getRawText).join('');
  return '';
};

const MermaidChart = ({ code }) => {
  const [svg, setSvg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'loose' });
    let isMounted = true;
    
    const renderChart = async () => {
      try {
        const uniqueId = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        const { svg } = await mermaid.render(uniqueId, code);
        if (isMounted) {
          setSvg(svg);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Invalid mermaid syntax');
          setSvg('');
        }
      }
    };
    
    if (code && code.trim() !== '') {
      renderChart();
    } else {
      setError("Mermaid code is empty");
    }
    
    return () => { isMounted = false; };
  }, [code]);

  if (error) {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-xl font-mono text-sm border border-red-200 my-6 shadow-sm overflow-auto">
        <p className="font-bold flex items-center gap-2 mb-2"><Terminal size={16} /> Mermaid Syntax Error</p>
        <pre className="whitespace-pre-wrap">{error}</pre>
        {error === "Mermaid code is empty" && <p className="mt-2 text-xs">The extracted code for this block was completely empty.</p>}
      </div>
    );
  }

  if (!svg) {
     return <div className="animate-pulse bg-gray-50 border border-gray-100 h-32 w-full rounded-xl my-6 flex items-center justify-center text-gray-400 font-medium">Rendering diagram...</div>;
  }

  return (
    <div 
      className="my-8 flex justify-center bg-white p-6 rounded-2xl border border-gray-200 shadow-sm transition-all overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: svg }} 
    />
  );
};

const CodeBlock = ({ className, language, children, ...props }) => {
  const [copied, setCopied] = useState(false);
  const codeRef = useRef(null);
  
  const copyToClipboard = async () => {
    if (!codeRef.current) return;
    try {
      await navigator.clipboard.writeText(codeRef.current.textContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code');
    }
  };

  return (
    <div className="relative group my-6 overflow-hidden rounded-2xl bg-[#0d1117] border border-gray-800 shadow-xl">
      <div className="flex items-center justify-between px-4 py-3 bg-[#161b22] border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 bg-[#ff5f56] rounded-full"></div>
            <div className="w-3 h-3 bg-[#ffbd2e] rounded-full"></div>
            <div className="w-3 h-3 bg-[#27c93f] rounded-full"></div>
          </div>
          {language && <span className="text-gray-400 text-xs font-mono uppercase tracking-wider ml-2">{language}</span>}
        </div>
        <button
          onClick={copyToClipboard}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/10 transition-colors rounded-lg"
        >
          {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy Code'}
        </button>
      </div>
      <div className="overflow-x-auto">
        <pre className="p-5 text-[14px] leading-tight text-gray-100 font-mono m-0">
          <code ref={codeRef} className={className} {...props}>
            {children}
          </code>
        </pre>
      </div>
    </div>
  );
};

const useMDXcomponents = () => {
    const isMobile = useIsMobile();

    return {
        customer: ({ node, children, ...props }) => (
            <div className="text-gray-800 text-sm italic border-l-4 border-indigo-400 pl-4 py-2 my-2 bg-indigo-50/50 rounded-r-md" {...props}>
                {children}
            </div>
        ),
        h1: ({ node, children, ...props }) => {
            const id = typeof children === 'string' ? children.toLowerCase().replace(/\s+/g, '-') : '';
            return (
                <h1 id={id} className="text-2xl md:text-5xl font-extrabold text-gray-900 tracking-tight mt-8 md:mt-12 mb-4 md:mb-6 pb-3 md:pb-4 border-b border-gray-200 break-words" {...props}>
                    {children}
                </h1>
            );
        },

        h2: ({ node, children, ...props }) => {
            const id = typeof children === 'string' ? children.toLowerCase().replace(/\s+/g, '-') : '';
            return (
                <h2 id={id} className="text-xl md:text-3xl font-bold text-gray-800 tracking-tight mt-6 md:mt-10 mb-3 md:mb-5 break-words" {...props}>
                    {children}
                </h2>
            );
        },

        h3: ({ node, children, ...props }) => {
            const id = typeof children === 'string' ? children.toLowerCase().replace(/\s+/g, '-') : '';
            return (
                <h3 id={id} className="text-lg md:text-2xl font-semibold text-gray-800 tracking-tight mt-5 md:mt-8 mb-3 md:mb-4 break-words" {...props}>
                    {children}
                </h3>
            );
        },

        h4: ({ node, ...props }) => (
            <h4 className="text-base md:text-xl font-semibold text-gray-800 mt-4 md:mt-6 mb-2 md:mb-3 break-words" {...props} />
        ),

        p: ({ node, ...props }) => (
            <p className="text-[15px] leading-relaxed text-gray-800 my-4" {...props} />
        ),

        ul: ({ node, ...props }) => (
            <ul className="list-disc pl-5 space-y-1.5 text-[15px] leading-relaxed text-gray-800 my-4 marker:text-gray-400" {...props} />
        ),

        ol: ({ node, ...props }) => (
            <ol className="list-decimal pl-5 space-y-1.5 text-[15px] leading-relaxed text-gray-800 my-4 marker:text-gray-500 font-medium" {...props} />
        ),

        li: ({ node, ...props }) => (
            <li className="pl-1" {...props} />
        ),

        blockquote: ({ node, ...props }) => (
            <blockquote className="border-l-4 border-gray-300 bg-gray-50 text-gray-700 italic py-3 px-5 my-5 rounded-r-lg text-[15px] leading-relaxed" {...props} />
        ),

        // Properly map outer pre block. If it contains a code block, use a div wrapper to avoid invalid HTML hydration errors
        pre: ({ node, children, ...props }) => {
            const hasCodeChild = node?.children?.length === 1 && node.children[0].tagName === 'code';
            if (hasCodeChild) {
                return <div className="code-block-wrapper my-6" {...props}>{children}</div>;
            }
            return <pre className="p-4 bg-gray-100 rounded-lg overflow-auto text-sm my-6 border border-gray-200" {...props}>{children}</pre>;
        },

        code: ({ node, className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : '';
            
            // Checks to reliably determine if this is a standalone code block
            const isBlock = match || (typeof children === 'string' && children.includes('\n')) || Array.isArray(children);
            
            if (isBlock) {
                if (language === 'mermaid') {
                    // Extract safe string regardless of rehypeHighlight modifications
                    let rawText = '';
                    if (typeof children === 'string') {
                        rawText = children;
                    } else if (Array.isArray(children) && typeof children[0] === 'string') {
                        rawText = children.join('');
                    } else {
                        rawText = getRawText(node);
                    }
                    return <MermaidChart code={rawText.trim()} />;
                }
                return <CodeBlock className={className} language={language} {...props}>{children}</CodeBlock>;
            }
            
            // Inline code styling
            return (
                <code className="bg-[#f0f0f5] text-[#eb5757] rounded-md font-mono text-[14px] px-[6px] py-[3px] font-medium border border-gray-200 whitespace-pre-wrap break-words" {...props}>
                    {children}
                </code>
            );
        },

        a: ({ node, href, children, ...props }) => (
            <a 
                href={href}
                className="text-blue-600 font-medium hover:text-blue-800 hover:underline inline-flex items-center"
                target={href?.startsWith('http') ? '_blank' : undefined}
                rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                {...props}
            >
                {children}
            </a>
        ),

        img: ({ node, src, alt, ...props }) => (
            <div className="my-8 rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-gray-50 flex flex-col items-center">
                <img src={src} alt={alt} className="max-w-full h-auto object-contain max-h-[70vh]" {...props} />
                {alt && <div className="p-3 text-center text-sm text-gray-500 w-full border-t border-gray-200 bg-white">{alt}</div>}
            </div>
        ),

        hr: ({ node, ...props }) => (
            <hr className="my-10 border-t-2 border-gray-100 rounded-full" {...props} />
        ),

        table: ({ node, ...props }) => (
            <div className="overflow-x-auto my-8 border border-gray-200 rounded-xl shadow-sm bg-white">
                <table className="min-w-full divide-y divide-gray-200" {...props} />
            </div>
        ),

        thead: ({ node, ...props }) => (
            <thead className="bg-gray-50" {...props} />
        ),

        tbody: ({ node, ...props }) => (
            <tbody className="divide-y divide-gray-200" {...props} />
        ),

        tr: ({ node, ...props }) => (
            <tr className="hover:bg-gray-50 transition-colors" {...props} />
        ),

        th: ({ node, ...props }) => (
            <th className="px-6 py-4 text-left text-[13px] font-bold text-gray-700 uppercase tracking-wider" {...props} />
        ),

        td: ({ node, ...props }) => (
            <td className="px-6 py-4 text-[15px] text-gray-700 border-t border-gray-100" {...props} />
        ),

        strong: ({ node, ...props }) => (
            <strong className="font-semibold text-gray-900" {...props} />
        ),

        em: ({ node, ...props }) => (
            <em className="italic text-gray-800" {...props} />
        ),
    };
}

export default useMDXcomponents;