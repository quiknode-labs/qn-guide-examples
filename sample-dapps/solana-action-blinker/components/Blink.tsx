import React, { useState } from 'react';
import ParsedAction from './ActionComponents/ParsedAction';
import ActionUrlSearchForm from './ActionComponents/ActionUrlSearchForm';
import ErrorMessage from './ErrorMessage';
import Container from './Container';
import useActionFetch from '@/hooks/useActionFetch';
import InfoBox from './InfoBox';
import { QnSkeletonRows } from '../qn-kit/react';

const Blink: React.FC = () => {
    const { getResults, error, isLoading, fetchActionGet } = useActionFetch();
    const [showParsedAction, setShowParsedAction] = useState(false);
    const [actionUrl, setActionUrl] = useState<string>('');

    const handleActionFetch = async (url: string) => {
        setActionUrl(url);
        await fetchActionGet(url);
        setShowParsedAction(true);
    };

    if (showParsedAction && getResults) {
        return (
            <div className="mx-auto grid w-full max-w-3xl gap-4">
                <div>
                    <button
                        type="button"
                        className="qn-btn qn-btn--ghost qn-btn--size-xs"
                        onClick={() => setShowParsedAction(false)}
                    >
                        <span aria-hidden="true">←</span> Back
                    </button>
                </div>
                <Container>
                    <ParsedAction results={getResults} actionUrl={actionUrl} />
                </Container>
            </div>
        );
    }

    return (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <Container>
                <div className="qn-card__header">
                    <h2 className="qn-card__title">Parse a Solana Action by URL</h2>
                    <p className="qn-card__description">
                        Paste an Action URL, a <span className="font-mono text-[13px]">solana-action:</span> link or a website that serves <span className="font-mono text-[13px]">actions.json</span>.
                    </p>
                </div>
                <ActionUrlSearchForm onSubmit={handleActionFetch} loading={isLoading} />
                {isLoading && <QnSkeletonRows rows={4} />}
                {error && <ErrorMessage message={error} />}
            </Container>
            <InfoBox />
        </div>
    );
};

export default Blink;
