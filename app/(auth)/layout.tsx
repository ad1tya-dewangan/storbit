import GithubLink from "@/components/GithubLink";
import Image from "next/image";

const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="flex min-h-screen">
            <section className="bg-[#111111] p-10 hidden w-1/2 items-center justify-center lg:flex xl:w-2/5">
                <div className="flex flex-col max-h-[800px] max-w-[430px] justify-center space-y-12">
                    <Image
                        src="/assets/icons/logo-full.svg"
                        alt="log"
                        width={224}
                        height={82}
                        className="h-auto"
                    />
                    <div className="space-y-5 text-white">
                        <h1 className="h1">All your files, safely in orbit</h1>
                        <p className="body-1">
                            Upload, organise and share your documents from one place.
                        </p>
                    </div>
                    <Image
                        src="/assets/images/files.png"
                        alt="Files"
                        width={342}
                        height={342}
                        className="transition-all hover:rotate-2 hover:scale-105"
                    />
                </div>
            </section>

            <section className="flex flex-1 flex-col items-center bg-white p-4 py-10 lg:justify-center lg:p-10 lg:py-0">
                <div className="mb-16 lg:hidden">
                    <Image
                        src="/assets/icons/logo-full-brand.svg"
                        alt="log0"
                        width={224}
                        height={82}
                        className="h-auto w-[200px] lg:w-[250px]"
                    />
                </div>
                {children}
                <GithubLink
                    className="mt-auto mb-2 flex items-center gap-2 sm:mb-4"
                    showLabel={true}
                />
            </section>
        </div>
    );
};

export default Layout;
