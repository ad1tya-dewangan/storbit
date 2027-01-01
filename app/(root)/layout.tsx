import Header from "@/components/Header";
import MobileNavigation from "@/components/MobileNavigation";
import Sidebar from "@/components/Sidebar";
import { getCurrentUser } from "@/lib/actions/user.actions";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Toaster } from "@/components/ui/toast";
import { connection } from "next/server";

export const instant = false;

const AuthenticatedLayout = async ({ children }: { children: React.ReactNode }) => {
    await connection();
    const currentUser = await getCurrentUser();
    if (!currentUser) return redirect("/sign-in");

    return (
        <main className="flex h-screen">
            <Sidebar {...currentUser} />
            <section className="flex h-full flex-1 flex-col">
                <MobileNavigation {...currentUser} />
                <Header userId={currentUser.$id} accountId={currentUser.accountId} />
                <div className="main-content">{children}</div>
            </section>
            <Toaster />
        </main>
    );
};

const Layout = ({ children }: { children: React.ReactNode }) => (
    <Suspense
        fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}
    >
        <AuthenticatedLayout>{children}</AuthenticatedLayout>
    </Suspense>
);

export default Layout;
