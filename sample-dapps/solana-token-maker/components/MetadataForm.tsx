'use client'

import { ChangeEvent, Dispatch, SetStateAction } from 'react';
import { MetadataFormInputs } from '@/utils/types';


const inputFieldClasses = 'qn-input qn-input--sm w-full';
const labelClass = 'qn-field__label';

interface Props {
    setFormData: Dispatch<SetStateAction<MetadataFormInputs>>;
    formData: MetadataFormInputs
}

export default function MetadataForm({ setFormData, formData }: Props) {

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <form className="grid gap-5" >
            <div className="qn-card__header">
                <h2 className="qn-card__title">
                    2. Enter metadata
                </h2>
                <p className="qn-card__description">Stored as JSON on IPFS and linked from the token&apos;s onchain metadata.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="qn-field">
                    <label htmlFor="name" className={labelClass}>Token name</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="The Quickest Token"
                        className={inputFieldClasses}
                        required
                    />
                </div>


                <div className="qn-field">
                    <label htmlFor="symbol" className={labelClass}>Symbol</label>
                    <input
                        type="text"
                        id="symbol"
                        name="symbol"
                        value={formData.symbol}
                        onChange={handleChange}
                        placeholder="$TQT"
                        className={inputFieldClasses}
                        required
                    />
                </div>


                <div className="qn-field sm:col-span-2">
                    <label htmlFor="description" className={labelClass}>Description</label>
                    <input
                        type="text"
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Just a token that moves fast!"
                        className={inputFieldClasses}
                        maxLength={100}
                        required
                    />
                    <span className="qn-field__hint">Up to 100 characters.</span>
                </div>


                <div className="qn-field">
                    <label htmlFor="decimals" className={labelClass}>Number of token decimals</label>
                    <input
                        type="number"
                        id="decimals"
                        name="decimals"
                        value={formData.decimals || ''}
                        onChange={handleChange}
                        placeholder="6"
                        className={inputFieldClasses}
                        maxLength={2}
                        required
                    />
                </div>


                <div className="qn-field">
                    <label htmlFor="amount" className={labelClass}>Number of tokens to mint</label>
                    <input
                        type="number"
                        id="amount"
                        name="amount"
                        value={formData.amount || ''}
                        onChange={handleChange}
                        placeholder="1000000"
                        className={inputFieldClasses}
                        maxLength={15}
                        required
                    />
                </div>
            </div>
        </form>
    );
}
