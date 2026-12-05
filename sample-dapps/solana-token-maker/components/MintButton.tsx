import React from 'react';
import Spinner from "@/components/Spinner"; // Adjust the import path as needed

interface Props {
    disableButton: boolean;
    isUploading: boolean;
    onClick: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
}

const MintButton: React.FC<Props> = ({ disableButton, isUploading, onClick }) => {
    const buttonDisplay = disableButton ? "Fill out form" : isUploading ? <><Spinner /> Minting</> : "Mint token";
    const disabled = disableButton || isUploading;
    return (
        <form className="" onSubmit={onClick}>
            <button
                type="submit"
                disabled={disabled}
                className="qn-btn qn-btn--default qn-btn--size-sm w-full"
            >
                {buttonDisplay}
            </button>
        </form>
    );
};

export default MintButton;
