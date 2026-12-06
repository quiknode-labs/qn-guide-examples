import React, { useEffect } from "react";
import { ActionGetResponse } from "@solana/actions";
import { useWallet } from "@solana/wallet-adapter-react";
import { toast } from "sonner";
import useActionFetch from "@/hooks/useActionFetch";
import useTransactionProcessor from "@/hooks/useTransactionProcessor";
import ActionButtons from "./ActionButtons";
import ActionDetails from "./ActionDetails";
import ErrorMessage from "../ErrorMessage";
import { QnAlert, QnEmptyState } from "../../qn-kit/react";

interface ParsedActionProps {
    results: ActionGetResponse;
    actionUrl: string;
}

const ParsedAction: React.FC<ParsedActionProps> = ({ results, actionUrl }) => {
    const { connected, publicKey } = useWallet();
    const { icon, title, description, label, disabled, links, error } = results;
    const { fetchActionPost, postResults, isLoading } = useActionFetch();
    const { transactionError, transactionUrl } = useTransactionProcessor(postResults);
    const handleActionSubmit = async (url?: string) => {
        if (!publicKey || !connected) {
            toast.error("Wallet not connected");
            return;
        }
        await fetchActionPost(url ?? actionUrl, publicKey.toBase58());
    };

    useEffect(() => {
        if (transactionUrl) {
            toast.success(
                <div>
                    Success!&nbsp;
                    <a href={transactionUrl} target='_blank' rel='noreferrer'>
                        View transaction ↗
                    </a>
                </div>
            );
        }
    }, [transactionUrl]);

    return (
        <div className="qn-stack">
            <div className="qn-card__header">
                <h2 className="qn-card__title">Parsed action</h2>
                <p className="qn-card__description break-all font-mono text-[13px]">{actionUrl}</p>
            </div>

            <ActionDetails
                icon={icon}
                title={title}
                description={description}
                label={label}
                disabled={disabled}
            />

            <QnAlert tone="warning" title="Warning">
                <p>These actions have not been vetted and could potentially be malicious. Use at your own risk. Always verify the source and content of actions before proceeding.</p>
            </QnAlert>

            {connected ? (
                <ActionButtons
                    links={links}
                    label={label}
                    disabled={disabled || isLoading}
                    onSubmit={handleActionSubmit}
                    actionUrl={actionUrl}
                />
            ) : (
                <QnEmptyState
                    title="Please connect your wallet to view available actions."
                    description="Use Select Wallet in the header. Nothing is signed until you approve it in your wallet."
                />
            )}

            {error && <ErrorMessage message={error.message} />}
            {transactionError && <ErrorMessage message={transactionError} />}
        </div>
    );
};

export default ParsedAction;