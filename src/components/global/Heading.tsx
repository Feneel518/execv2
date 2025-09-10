import Image from "next/image";
import { FC } from "react";

interface HeadingProps {
  children?: React.ReactNode;
}

const Heading: FC<HeadingProps> = ({ children }) => {
  return (
    <div>
      <div className="bg-background w-full h-[50.4mm] flex items-center justify-center flex-col text-white  ">
        <div className="">
          <Image
            draggable={false}
            src={"/fullLogo.png"}
            alt="Explosion Proof Electrical Logo"
            width={300}
            height={100}></Image>
        </div>

        <div className="text-center text-xs">
          Plot no. 920, GIDC, phase 4 , vapi, Gujarat, India
        </div>
        <div className="text-center text-xs">
          info@explosionproofelectrical.com | 24AAAFE759
        </div>
      </div>
      <div className="bg-secondary h-2 w-full"></div>
      <div className="">{children}</div>
    </div>
  );
};

export default Heading;
