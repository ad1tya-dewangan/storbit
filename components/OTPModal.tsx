"use client";

import React, { useState } from "react";
import { Button } from "./ui/button";
import Image from "next/image";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";
import { verifySecret, sendEmailOTP } from "@/lib/actions/user.actions";
import { useRouter } from "next/navigation";

const OTPModal = ({
    accountId,
    email,
    onClose,
}: {
    accountId: string;
    email: string;
    onClose: () => void;
}) => {
    const router = useRouter();
    // Previous local open state stayed false when AuthForm reused this modal.
    // const [isOpen, setIsOpen] = useState(true);
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        setErrorMessage("");
        setIsLoading(true);

        try {
            const sessionId = await verifySecret({ accountId, password });

            if (sessionId) {
                router.push("/");
            } else {
                setErrorMessage("Unable to verify the code. Please try again.");
            }
        } catch (error) {
            console.error("Failed to verify OTP:", error);
            setErrorMessage("Unable to verify the code. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOTP = async () => {
        setErrorMessage("");
        setIsResending(true);
        try {
            await sendEmailOTP({ email, accountId });
        } catch (error) {
            console.error("Failed to resend OTP:", error);
            setErrorMessage("Unable to resend the code. Please try again.");
        } finally {
            setIsResending(false);
        }
    };

    // Previous approach kept visibility in the mounted modal:
    // <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
    return (
        <AlertDialog
            open
            onOpenChange={open => {
                if (!open) onClose();
            }}
        >
            <AlertDialogContent className="shad-alert-dialog">
                <AlertDialogHeader className="relative flex flex-col justify-center">
                    <AlertDialogTitle className="h2 text-center">
                        Enter your OTP
                        {/* Previous close handler: onClick={() => setIsOpen(false)} */}
                        <Image
                            src="/assets/icons/close-dark.svg"
                            alt="Close"
                            width={20}
                            height={20}
                            onClick={onClose}
                            className="otp-close-button"
                        />
                    </AlertDialogTitle>
                    <AlertDialogDescription className="subtitle-2 text-center text-light-100">
                        We have sent a code to <span className="pl-1 text-red">{email}</span>
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <InputOTP
                    maxLength={6}
                    value={password}
                    onChange={value => {
                        setPassword(value);
                        setErrorMessage("");
                    }}
                >
                    <InputOTPGroup className="shad-otp">
                        <InputOTPSlot index={0} className="shad-otp-slot" />
                        <InputOTPSlot index={1} className="shad-otp-slot" />
                        <InputOTPSlot index={2} className="shad-otp-slot" />
                        <InputOTPSlot index={3} className="shad-otp-slot" />
                        <InputOTPSlot index={4} className="shad-otp-slot" />
                        <InputOTPSlot index={5} className="shad-otp-slot" />
                    </InputOTPGroup>
                </InputOTP>

                <AlertDialogFooter>
                    <div className="flex w-full flex-col gap-4">
                        <AlertDialogAction
                            onClick={handleSubmit}
                            className="shad-submit-btn h-12"
                            type="button"
                            disabled={isLoading || password.length !== 6}
                        >
                            Submit
                            {isLoading && (
                                <Image
                                    src="/assets/icons/loader.svg"
                                    alt="loader"
                                    width={24}
                                    height={24}
                                    className="ml-2 animate-spin"
                                />
                            )}
                        </AlertDialogAction>
                        <div className="subtitle-2 mt-2 text-center text-light-100">
                            Didn&apos;t get a code?
                            <Button
                                type="button"
                                variant="link"
                                className="pl-1 text-brand-200"
                                onClick={handleResendOTP}
                                disabled={isResending}
                            >
                                {isResending ? "Sending..." : "Click to resend"}
                            </Button>
                        </div>
                        {errorMessage && <p className="error-message">{errorMessage}</p>}
                    </div>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

export default OTPModal;
