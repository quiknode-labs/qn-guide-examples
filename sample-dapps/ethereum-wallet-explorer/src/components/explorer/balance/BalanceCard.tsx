import React from 'react'
import { QnAddress } from "../../../qn-kit/react";
import Balance, { BalanceProps } from "./Balance";

const BalanceCard = ({ walletAddress }: BalanceProps) => (
    <section className="qn-section" aria-label="Wallet">
        <div className="qn-section__head">
            <div className="qn-stack qn-stack--xs">
                <span className="qn-label qn-label--muted">Wallet</span>
                <QnAddress value={walletAddress} chars={20} href={`https://etherscan.io/address/${walletAddress}`} />
            </div>
        </div>
        <div className="qn-grid qn-grid--4">
            <Balance walletAddress={walletAddress} />
        </div>
    </section>
);

export default BalanceCard;
