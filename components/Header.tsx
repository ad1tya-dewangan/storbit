import { Button } from "@/components/ui/button";
import Image from "next/image";
import Search from "@/components/Search";
import FileUploader from "@/components/FileUploader";
import GithubLink from "@/components/GithubLink";
import { signOutUser } from "@/lib/actions/user.actions";

const Header = ({ userId, accountId }: { userId: string; accountId: string }) => {
    return (
        <header className="header">
            <Search />
            <div className="header-wrapper">
                <GithubLink className="mr-4 " />
                <FileUploader ownerId={userId} accountId={accountId} />
                <form
                    action={async () => {
                        "use server";
                        await signOutUser();
                    }}
                >
                    <Button type="submit" className="sign-out-button">
                        <Image
                            src="/assets/icons/logout-red.svg"
                            alt="logo"
                            width={24}
                            height={24}
                            className="w-6"
                        />
                    </Button>
                </form>
            </div>
        </header>
    );
};

export default Header;
