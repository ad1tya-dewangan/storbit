"use client";

import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import Image from "next/image";
import { convertFileSize, convertFileToUrl, getFileType } from "@/lib/utils";
import Thumbnail from "@/components/Thumbnail";
import { MAX_FILE_SIZE } from "@/constants";
import { toast } from "@/components/ui/toast";
import { uploadFile } from "@/lib/actions/file.action";
import { usePathname } from "next/navigation";

interface Props {
    ownerId: string;
    accountId: string;
    className?: string;
}

const FileUploader = ({ ownerId, accountId, className }: Props) => {
    const path = usePathname();
    //state for files
    const [files, setFiles] = useState<File[]>([]);

    const handleRemoveFile = (
        e: React.MouseEvent<HTMLImageElement, MouseEvent>,
        fileName: string,
    ) => {
        e.stopPropagation();
        setFiles(prevFiles => prevFiles.filter(file => file.name !== fileName));
    };

    const { getRootProps, getInputProps } = useDropzone({
        onDrop: async (acceptedFiles: File[]) => {
            setFiles(acceptedFiles);
            const uploadPromises = acceptedFiles.map(async file => {
                if (file.size > MAX_FILE_SIZE) {
                    setFiles(prevFiles => prevFiles.filter(f => f.name !== file.name));
                    return toast.add({
                        description: (
                            <span className="body-2 text-white">
                                <span className="font-semibold">{file.name}</span> is too large. Max
                                file size is 50Mb.
                            </span>
                        ),
                        type: "error",
                    });
                }
                return uploadFile({ file, ownerId, accountId, path })
                    .then(uploadedFile => {
                        if (uploadedFile) {
                            setFiles(prevFiles => prevFiles.filter(f => f.name !== file.name));
                        }
                    })
                    .catch(() => {
                        setFiles(prevFiles => prevFiles.filter(f => f.name !== file.name));
                        toast.add({
                            description: (
                                <span className="body-2 text-white">
                                    <span className="font-semibold">{file.name}</span> failed to
                                    upload.
                                </span>
                            ),
                            type: "error",
                        });
                    });
            });
            await Promise.all(uploadPromises);
        },
    });

    return (
        <div {...getRootProps()} className="cursor-pointer">
            <input {...getInputProps()} />
            <Button type="button" className={cn("uploader-button", className)}>
                <Image src="/assets/icons/upload.svg" alt="upload" width={24} height={24} />{" "}
                <p>Upload</p>
            </Button>
            {files.length > 0 && (
                <ul className="uploader-preview-list">
                    <h4 className="h4 text-light-100">Uploading</h4>
                    {files.map((file, index) => {
                        const { type, extension } = getFileType(file.name);
                        return (
                            <li key={`${file.name}-${index}`} className="uploader-preview-item">
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                    <Thumbnail
                                        type={type}
                                        extension={extension}
                                        url={convertFileToUrl(file)}
                                    />
                                    <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                                        <p className="preview-item-name">{file.name}</p>
                                        <Image
                                            src="/assets/icons/file-loader.gif"
                                            alt="Loader"
                                            width={80}
                                            height={26}
                                        />
                                    </div>
                                </div>

                                <Image
                                    src="/assets/icons/remove.svg"
                                    alt="Remove"
                                    width={24}
                                    height={24}
                                    onClick={e => handleRemoveFile(e, file.name)}
                                />
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default FileUploader;
