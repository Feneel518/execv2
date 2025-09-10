import Image from "next/image";
import { FC } from "react";

interface SmallHeadingProps {}

const SmallHeading: FC<SmallHeadingProps> = ({}) => {
  return (
    <div className="absolute w-full">
      <div className="bg-background w-full h-20 flex items-center justify-center flex-col text-white ">
        <div className="relative w-48 aspect-[1857/619]">
          <Image
            src={"/fullLogo.png"}
            alt="Explosion Proof Electrical Logo"
            fill
            className="object-contain"></Image>
        </div>
      </div>
      <div className="bg-secondary h-2 w-full"></div>
    </div>
  );
};

export default SmallHeading;
