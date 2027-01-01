'use client'

import { MintUploadState } from '@/utils/types';
import { useState, useCallback, ChangeEvent, useEffect, Dispatch, SetStateAction } from 'react';

const acceptedFileTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif'];

interface Props {
    setUploadState: Dispatch<SetStateAction<MintUploadState>>;
    uploadState: MintUploadState
}

export default function Uploader({ setUploadState, uploadState }: Props) {
    const [dragActive, setDragActive] = useState(false);

    const { imagePreview, file, errorMessage } = uploadState;

    useEffect(() => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result;
            setUploadState((prev) => ({ ...prev, imagePreview: result ? String(result) : null }));
        };
        reader.readAsDataURL(file);
        return () => reader.abort();
    }, [file]);

    const handleFile = (selectedFile: File) => {
        if (selectedFile.size / 1024 / 1024 > 10) {
            setUploadState((prev) => ({ ...prev, errorMessage: 'File size too big (max 50MB)' }));
            return;
        }
        if (!acceptedFileTypes.includes(selectedFile.type)) {
            setUploadState((prev) => ({ ...prev, errorMessage: 'File type not supported' }));
            return;
        }
        setUploadState((prev) => ({ ...prev, file: selectedFile, errorMessage: '' }));
    };

    const onDrop = useCallback(
        (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault()
            e.stopPropagation()
            setDragActive(false)

            const file = e.dataTransfer.files && e.dataTransfer.files[0];
            if (!file) return;
            handleFile(file);
        }, [handleFile]);

    const handleDrag = useCallback((e: React.DragEvent<HTMLDivElement>, isActive: boolean) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(isActive);
    }, [setDragActive]);

    const onChangePicture = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            const file = event.currentTarget.files && event.currentTarget.files[0];
            if (!file) return;
            handleFile(file);
        },
        [handleFile]
    )

    return (
        <form
            className="grid gap-5"
        >
            <div className="grid gap-5">
                <div className="qn-card__header">
                    <h2 className="qn-card__title">1. Upload a file</h2>

                    <p className="qn-card__description">
                        Accepted formats: .png, .jpg, .gif
                    </p>
                </div>
                <label
                    htmlFor="image-upload"
                    className={`group relative flex aspect-square w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-sm border bg-muted transition-colors hover:border-foreground ${dragActive ? 'border-foreground' : 'border-dashed border-border'}`}
                >
                    <div
                        className="absolute z-[5] h-full w-full"
                        onDragOver={(e) => handleDrag(e, true)}
                        onDragEnter={(e) => handleDrag(e, true)}
                        onDragLeave={(e) => handleDrag(e, false)}
                        onDrop={onDrop}
                    />
                    <div
                        className={`absolute z-[3] flex h-full w-full flex-col items-center justify-center px-10 transition-opacity ${imagePreview
                                ? 'bg-background/90 opacity-0 group-hover:opacity-100'
                                : 'opacity-100'
                            }`}
                    >
                        <svg
                            className={`${dragActive ? 'scale-110' : 'scale-100'
                                } h-6 w-6 text-muted-foreground transition-transform duration-75 group-hover:scale-110 group-active:scale-95`}
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path>
                            <path d="M12 12v9"></path>
                            <path d="m16 16-4-4-4 4"></path>
                        </svg>
                        <p className="mt-3 text-center text-sm text-foreground">
                            Drag and drop or click to upload.
                        </p>
                        <p className="mt-1 text-center text-[13px] text-muted-foreground">
                            Max file size: 10MB
                        </p>
                        <span className="sr-only">Photo upload</span>
                    </div>
                    {imagePreview && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={imagePreview}
                            alt="Preview"
                            className="h-full w-full object-cover"
                        />
                    )}
                </label>
                {errorMessage && (
                    <p className="qn-field__error" role="alert">
                        {errorMessage}
                    </p>
                )}
                <div className="absolute">
                    <input
                        id="image-upload"
                        name="image"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={onChangePicture}
                    />
                </div>
            </div>
        </form>
    )
}
