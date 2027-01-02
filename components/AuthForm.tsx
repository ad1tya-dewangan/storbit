"use client";

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { createAccount, signInUser } from "@/lib/actions/user.actions";
import OTPModal from "./OTPModal";

type FormType = "sign-in" | "sign-up";

const authFormSchema = (formType: FormType) => {
    return z.object({
        email: z.string().email(),
        fullName: formType === "sign-up" ? z.string().min(2).max(50) : z.string().optional(),
    });
};

const AuthForm = ({ type }: { type: FormType }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [errormessage, setErrorMessage] = useState("");
    // Previous approach: keeping only accountId left the old modal mounted after closing it.
    // const [accountId, setAccountId] = useState("");
    const [pendingAuth, setPendingAuth] = useState<{ accountId: string; email: string } | null>(
        null,
    );

    const formSchema = authFormSchema(type);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            fullName: "",
            email: "",
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setPendingAuth(null);
        setIsLoading(true);
        setErrorMessage("");
        try {
            const user =
                type === "sign-up"
                    ? await createAccount({
                          fullName: values.fullName || "",
                          email: values.email,
                      })
                    : await signInUser({ email: values.email });

            if (!user.accountId) {
                setErrorMessage(user.error || "Unable to sign in. Please try again.");
                return;
            }

            // Previous approach: setAccountId(user.accountId);
            setPendingAuth({ accountId: user.accountId, email: values.email });
        } catch {
            setErrorMessage(
                type === "sign-in"
                    ? "Failed to sign in. Please try again."
                    : "Failed to create an account. Please try again.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <form onSubmit={form.handleSubmit(onSubmit)} className="auth-form">
                <h1 className="form-title">{type === "sign-in" ? "Sign In" : "Sign Up"}</h1>
                {type === "sign-up" && (
                    <Controller
                        control={form.control}
                        name="fullName"
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <div className="shad-form-item">
                                    <FieldLabel htmlFor="fullName">Full Name</FieldLabel>
                                    <Input
                                        {...field}
                                        id="fullName"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Enter your full name"
                                        className="shad-input"
                                    />
                                </div>
                                {fieldState.error && (
                                    <FieldError
                                        errors={[fieldState.error]}
                                        className="shad-form-message"
                                    />
                                )}
                            </Field>
                        )}
                    />
                )}

                <Controller
                    control={form.control}
                    name="email"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <div className="shad-form-item">
                                <FieldLabel htmlFor="email">Email</FieldLabel>
                                <Input
                                    {...field}
                                    id="email"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Enter your email"
                                    className="shad-input"
                                />
                            </div>
                            {fieldState.error && (
                                <FieldError
                                    errors={[fieldState.error]}
                                    className="shad-form-message"
                                />
                            )}
                        </Field>
                    )}
                />

                <Button type="submit" className="form-submit-button" disabled={isLoading}>
                    {type === "sign-in" ? "Sign In" : "Sign Up"}
                    {isLoading && (
                        <Image
                            src="/assets/icons/loader.svg"
                            alt="loader"
                            width={24}
                            height={24}
                            className="ml-2 animate-spin"
                        />
                    )}
                </Button>

                {errormessage && <p className="error-message">*{errormessage}</p>}

                <div className="body-2 flex justify-center">
                    <p className="text-light-100">
                        {type === "sign-in"
                            ? "Don't have an account? "
                            : "Already have an account? "}
                    </p>
                    <Link
                        href={type === "sign-in" ? "/sign-up" : "/sign-in"}
                        className="ml-1 font-medium text-brand-200"
                    >
                        {" "}
                        {type === "sign-in" ? "Sign Up" : "Sign In"}
                    </Link>
                </div>
            </form>

            {/* Previous approach: {accountId && <OTPModal email={form.getValues("email")} accountId={accountId} />} */}
            {pendingAuth && (
                <OTPModal
                    email={pendingAuth.email}
                    accountId={pendingAuth.accountId}
                    onClose={() => setPendingAuth(null)}
                />
            )}
        </>
    );
};

export default AuthForm;
