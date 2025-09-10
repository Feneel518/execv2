import { FC } from "react";

interface FooterProps {
  pageNumber?: number;
  totalPages?: number;
  lastIndex?: boolean;
  notes?: string | null;
}

const Footer: FC<FooterProps> = ({
  pageNumber,
  totalPages,
  lastIndex,
  notes,
}) => {
  return (
    <div className="">
      <div
        className={`flex items-end ${
          notes ? "justify-between" : "justify-end "
        }  `}>
        {lastIndex && notes && (
          <div className="m-6 place-items-end font-black border border-background/20 p-2">
            Notes: {notes}
          </div>
        )}
        {lastIndex && (
          <div className="m-8 pt-2 border-t ">
            Explosion Proof Electrical Control
          </div>
        )}
      </div>
      <div className="w-full bg-background h-8 px-8 flex items-center text-white text-xs justify-between">
        <div className="">info@explosionproofelectrical.com</div>
        {pageNumber && totalPages && (
          <div className="">
            {pageNumber} of {totalPages}
          </div>
        )}
      </div>
    </div>
  );
};

export default Footer;
