import React, { useState } from 'react';

const InfoBox: React.FC = () => {
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

    const examples = [
        'https://www.tensor.trade/trade/tensorians',
        'https://jup.ag/swap/USDC-SOL',
        `solana-action:${baseUrl}/api/actions/memo`,
        `solana-action:${baseUrl}/api/actions/donate`,
    ];

    const docLinks = [
        {
            url: "https://www.quicknode.com/guides/solana-development/solana-pay/actions-and-blinks/",
            text: "What are Solana Actions and Blockchain Links (Blinks)?"
        },
        {
            url: "https://solana.com/docs/advanced/actions",
            text: "Solana Actions documentation"
        }
    ];

    const copyToClipboard = async (text: string, index: number) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedIndex(index);
            setTimeout(() => setCopiedIndex(null), 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    const getDisplayText = (url: string) => {
        if (url.startsWith(`solana-action:${baseUrl}/`)) {
            return 'solana-action:/' + url.split(`${baseUrl}/`)[1];
        }
        return url;
    };

    return (
        <aside className="qn-card qn-card--app min-w-0">
            <div className="qn-stack">
                <div className="qn-stack qn-stack--sm">
                    <h2 className="qn-label qn-label--muted">Try one of these example URLs</h2>
                    <ul className="grid gap-1">
                        {examples.map((example, index) => (
                            <li key={index} className="w-full min-w-0">
                                <button
                                    type="button"
                                    onClick={() => copyToClipboard(example, index)}
                                    className="flex w-full min-w-0 items-center gap-2 rounded px-2 py-1.5 -mx-2 text-left hover:bg-accent focus-visible:bg-accent"
                                    aria-label={`Copy ${example}`}
                                >
                                    <span className="min-w-0 flex-grow truncate font-mono text-[13px]" title={example}>
                                        {getDisplayText(example)}
                                    </span>
                                    <span className={`qn-badge flex-shrink-0 ${copiedIndex === index ? 'qn-badge--success' : 'qn-badge--outline'}`}>
                                        {copiedIndex === index ? 'Copied' : 'Copy'}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="qn-stack qn-stack--sm">
                    <h2 className="qn-label qn-label--muted">Learn more about Solana Actions</h2>
                    <div className="qn-linkstack">
                        {docLinks.map((link, index) => (
                            <a
                                key={index}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="qn-link qn-link--sm"
                            >
                                {link.text}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default InfoBox;
