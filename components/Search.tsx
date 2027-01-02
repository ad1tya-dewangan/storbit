"use client";

import Image from "next/image";
import { Input } from "@/components/ui/input";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { getFiles } from "@/lib/actions/file.action";
import Thumbnail from "@/components/Thumbnail";
import FormattedDateTime from "./FormattedDateTime";
import { useRouter } from "next/navigation";
import { useDebounce } from "use-debounce";

const Search = () => {
    const searchParams = useSearchParams();
    const searchQuery = searchParams.get("query") || "";
    const [query, setQuery] = useState(searchQuery);
    const [results, setResults] = useState<FileDocument[]>([]);
    const [open, setOpen] = useState(false);
    const skipNextSearch = useRef(false);
    const router = useRouter();
    const path = usePathname();
    const [debouncedQuery] = useDebounce(query, 300);

    useEffect(() => {
        if (query !== debouncedQuery) return;
        if (skipNextSearch.current) {
            skipNextSearch.current = false;
            return;
        }

        let active = true;
        const fetchFiles = async () => {
            if (debouncedQuery.length === 0) return;

            const files = await getFiles({
                types: [],
                searchText: debouncedQuery,
            });
            if (active) {
                setResults(files.documents);
                setOpen(true);
            }
        };
        fetchFiles();

        return () => {
            active = false;
        };
    }, [debouncedQuery, query]);

    const handleClickItem = (file: FileDocument) => {
        skipNextSearch.current = file.name !== query;
        setQuery(file.name);
        setOpen(false);
        setResults([]);
        router.push(
            `/${file.type === "video" || file.type === "audio" ? "media" : file.type + "s"}?query=${encodeURIComponent(file.name)}`,
        );
    };

    const clearSearch = () => {
        setQuery("");
        setResults([]);
        setOpen(false);
        router.replace(path);
    };

    return (
        <div className="search">
            <div className="search-input-wrapper">
                <Image src="/assets/icons/search.svg" alt="Search Icon" width={24} height={24} />
                <Input
                    value={query}
                    placeholder="Search files..."
                    className="search-input"
                    onChange={e => {
                        const nextQuery = e.target.value;
                        if (nextQuery.length === 0) {
                            clearSearch();
                            return;
                        }
                        setQuery(nextQuery);
                    }}
                />

                {query.length > 0 && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={clearSearch}
                        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <Image src="/assets/icons/close-dark.svg" alt="" width={16} height={16} />
                    </button>
                )}

                {open && (
                    <ul className="search-result">
                        {results.length > 0 ? (
                            results.map(file => (
                                <li
                                    key={file.$id}
                                    onClick={() => {
                                        handleClickItem(file);
                                    }}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex cursor-pointer items-center gap-4">
                                        <Thumbnail
                                            type={file.type}
                                            extension={file.extension}
                                            url={file.url}
                                            className="size-9 min-w-9"
                                        />
                                        <p className="subtitle-2 line-clamp-1 text-light-100">
                                            {file.name}
                                        </p>
                                    </div>
                                    <FormattedDateTime
                                        date={file.$createdAt}
                                        className="caption line-clamp-1 text-light-200"
                                    />
                                </li>
                            ))
                        ) : (
                            <p className="empty-result">No files found</p>
                        )}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default Search;
