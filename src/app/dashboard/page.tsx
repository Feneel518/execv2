import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { FC } from "react";

interface PageProps {}

const Page: FC<PageProps> = async ({}) => {
  const user = await currentUser();

  if (!user) {
    return redirect("/sign-in?redirectUrl=/dashboard");
  }
  return <div>Page</div>;
};

export default Page;
