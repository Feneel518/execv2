import { ClerkProvider } from "@clerk/nextjs";
import { FC } from "react";
import { NuqsAdapter } from "nuqs/adapters/next/app";

interface ProvidersProps {
  children?: React.ReactNode;
}

const Providers: FC<ProvidersProps> = ({ children }) => {
  return (
    <ClerkProvider>
      <NuqsAdapter>{children}</NuqsAdapter>
    </ClerkProvider>
  );
};

export default Providers;
