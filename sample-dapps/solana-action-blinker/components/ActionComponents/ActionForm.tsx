import React, { useState } from "react";
import { LinkedAction, ActionParameter } from "@solana/actions";

interface ActionFormProps {
    action: LinkedAction;
    onSubmit: (href: string) => void;
    baseUrl: string;
}

const ActionForm: React.FC<ActionFormProps> = ({ action, onSubmit, baseUrl }) => {
    const [params, setParams] = useState<Record<string, string>>({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        let updatedHref = action.href;

        // Replace any parameters in the href with their corresponding values from the form params
        Object.entries(params).forEach(([key, value]) => {
            updatedHref = updatedHref.replace(`{${key}}`, encodeURIComponent(value));
        });

        // If the href is a relative path, prepend the baseUrl
        if (!updatedHref.startsWith('http')) {
            updatedHref = new URL(updatedHref, baseUrl).toString();
        }

        onSubmit(updatedHref);
    };

    const handleParamChange = (name: string, value: string) => {
        setParams(prev => ({ ...prev, [name]: value }));
    };

    return (
        <form onSubmit={handleSubmit} className="grid w-full gap-2">
            {action.parameters?.map((param: ActionParameter) => (
                <div key={param.name} className="qn-field">
                    <label htmlFor={param.name} className="qn-field__label">
                        {param.label || param.name}
                    </label>
                    <input
                        type="text"
                        id={param.name}
                        name={param.name}
                        required={param.required}
                        onChange={(e) => handleParamChange(param.name, e.target.value)}
                        className="qn-input qn-input--sm w-full"
                        placeholder={`Enter ${param.label || param.name}`}
                    />
                </div>
            ))}
            <button
                type="submit"
                className="qn-btn qn-btn--secondary qn-btn--size-sm w-full"
            >
                {action.label}
            </button>
        </form>
    );
};

export default ActionForm;