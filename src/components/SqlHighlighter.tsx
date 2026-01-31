import { useEffect, useRef } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-sql';
import 'prismjs/themes/prism-tomorrow.css';

interface SqlHighlighterProps {
    code: string;
    className?: string;
}

export default function SqlHighlighter({ code, className = '' }: SqlHighlighterProps) {
    const codeRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (codeRef.current) {
            Prism.highlightElement(codeRef.current);
        }
    }, [code]);

    return (
        <pre className={`!bg-gray-950 !m-0 rounded-lg overflow-x-auto ${className}`}>
            <code ref={codeRef} className="language-sql !text-sm !leading-relaxed">
                {code}
            </code>
        </pre>
    );
}
