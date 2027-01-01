import React from "react";
import Image from "next/image";

interface ActionDetailsProps {
    icon: string;
    title: string;
    description: string;
    label: string;
    disabled?: boolean;
}

const Row: React.FC<{ term: string; children: React.ReactNode }> = ({ term, children }) => (
    <div className="grid gap-1 border-t border-border py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-4">
        <dt className="qn-label qn-label--muted pt-0.5">{term}</dt>
        <dd className="m-0 min-w-0 break-words text-sm">{children}</dd>
    </div>
);

const ActionDetails: React.FC<ActionDetailsProps> = ({ icon, title, description, label, disabled }) => (
    <>
        <Image src={icon} width={50} height={50} alt={title} className="rounded-sm border border-border" />
        <dl className="m-0 border-b border-border">
            <Row term="Title">{title}</Row>
            <Row term="Description">{description}</Row>
            <Row term="Label">{label}</Row>
            <Row term="Disabled">{disabled ? 'Yes' : 'No'}</Row>
        </dl>
    </>
);

export default ActionDetails;
