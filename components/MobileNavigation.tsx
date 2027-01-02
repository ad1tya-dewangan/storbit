"use client";

import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { cn } from "cn";
import { navItems } from "@/constants";
import FileUploader from "@/components/FileUploader";
import { Button } from "./ui/button";
import { signOutUser } from "@/lib/actions/user.actions";
import GithubLink from "@/components/GithubLink";

interface Props {
    $id: string;
    accountId: string;
    fullName: string;
    avatar: string;
    email: string;
}

const MobileNavigation = ({ $id: ownerId, accountId, fullName, avatar, email }: Props) => {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();
    return (
        <header className="mobile-header">
            <Image
                src="/assets/icons/logo-full-brand.svg"
                alt="logo"
                width={120}
                height={52}
                className="h-auto cursor-pointer"
            />
            <GithubLink className="flex-1 mt-[18px] ml-65" />
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger className="cursor-pointer">
                    <Image src="/assets/icons/menu.svg" alt="search" width={30} height={30} />
                </SheetTrigger>
                <SheetContent className="shad-sheet h-screen px-3">
                    <SheetTitle>
                        <div className="header-user">
                            <Image
                                src={avatar}
                                alt="Avatar"
                                width={44}
                                height={44}
                                className="header-user-avatar"
                            />
                            <div className="sm:hidden lg:block">
                                <p className="subtitle-2 capitalize">{fullName}</p>
                                <p className="caption">{email}</p>
                            </div>
                        </div>
                        <Separator className="mb-4 bg-light-200/20" />
                    </SheetTitle>

                    <nav className="mobile-nav">
                        <ul className="mobile-nav-list">
                            {navItems.map(({ url, name, icon }) => (
                                <Link key={name} href={url} className="lg:w-full">
                                    <li
                                        className={cn(
                                            "mobile-nav-item",
                                            pathname === url && "shad-active",
                                        )}
                                    >
                                        <Image
                                            src={icon}
                                            alt={name}
                                            width={24}
                                            height={24}
                                            className={cn(
                                                "nav-icon",
                                                pathname === url && "nav-icon-active",
                                            )}
                                        />
                                        <p>{name}</p>
                                    </li>
                                </Link>
                            ))}
                        </ul>
                        <Separator className="my-5 bg-light-200/20 mt-8" />
                        <FileUploader ownerId={ownerId} accountId={accountId} className="mt-4" />
                    </nav>

                    <Separator className="my-5 bg-light-200/20" />
                    <div className="flex flex-col justify-between gap-5 pb-5">
                        <Button
                            type="submit"
                            className="mobile-sign-out-button"
                            onClick={async () => await signOutUser()}
                        >
                            <Image
                                src="/assets/icons/logout-red.svg"
                                alt="logo"
                                width={24}
                                height={24}
                            />
                            <p>Logout</p>
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>
        </header>
    );
};

export default MobileNavigation;
