import React from "react";
import { LinkedAction } from "@solana/actions";
import ActionForm from "./ActionForm";

interface ActionButtonsProps {
    links?: { actions: LinkedAction[] };
    label: string;
    disabled?: boolean;
    onSubmit: (url?: string) => void;
    actionUrl: string;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({ links, label, disabled, onSubmit, actionUrl }) => {
    const getBaseUrl = (url: string) => {
        const parsedUrl = new URL(url);
        return `${parsedUrl.protocol}//${parsedUrl.host}`;
    };
    const baseUrl = getBaseUrl(actionUrl);

    if (links?.actions) {
        return (
            <div className="qn-stack qn-stack--sm">
                <h3 className="qn-label qn-label--muted">Linked actions</h3>
                <div className="grid w-full grid-cols-1 items-end gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {links.actions.map((action, index) => (
                        <ActionForm
                            key={index}
                            action={action}
                            onSubmit={onSubmit}
                            baseUrl={baseUrl}
                        />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <button
            onClick={() => onSubmit()}
            disabled={disabled}
            className="qn-btn qn-btn--default qn-btn--size-sm w-full"
        >
            {label}
        </button>
    );
};

export default ActionButtons