"use client";

import A4Page from "@/components/global/A4Page";
import Footer from "@/components/global/Footer";
import Heading from "@/components/global/Heading";
import SmallHeading from "@/components/global/SmallHeading";
import { Prisma } from "@/generated/prisma";
import { formatPONumber } from "@/lib/constants/financialYear";
import { FC, useState } from "react";
import PurchaseOrderPageTable from "./PurchaseOrderPageTable";
import { purchaseOrderTerms } from "@/lib/constants/TermsAndConditions";

interface PurchaseOrderPageProps {
  po: Prisma.PurchaseOrderGetPayload<{
    include: {
      items: {
        include: {
          material: true;
        };
      };
      supplier: true;
    };
  }>;
}

const PurchaseOrderPage: FC<PurchaseOrderPageProps> = ({ po }) => {
  const [perPage, setPerPage] = useState([po.items.length]);

  let pages = perPage.map((amount, i) => {
    let offset = perPage
      .slice(0, i)
      .reduce((total, amount) => total + amount, 0);
    return po.items.slice(offset, offset + amount);
  });

  const totals = {
    subTotal: po.subTotal,
    discountPct: po.discount,
    netTotal:
      po.subTotal && po.discount && po.subTotal * (1 - po.discount / 100),
    taxAmount: po.taxTotal,
    grandTotal: po.grandTotal,
  };
  return (
    <div className="flex flex-col gap-4 print:gap-0">
      {pages.map((group, index, list) => {
        return (
          <A4Page
            showLogo={true}
            cancelled={po.status === 'CANCELLED'}
            key={index}
            heading={
              index === 0 ? (
                <Heading>
                  <div className="grid grid-cols-2 p-8 border-b ">
                    <div className="">
                      <h3 className="font-bold text-xl">{po.supplier.name}</h3>
                      <h3 className="flex items-center gap-2 text-nowrap">
                        {po.supplier.address}
                      </h3>
                      <h3 className="flex items-center gap-1 flex-nowrap">
                        {po.supplier.phone}
                      </h3>
                      <h3 className="flex-nowrap">{po.supplier.gstin}</h3>
                    </div>
                    <div className="place-items-end">
                      <h1 className="text-3xl uppercase tracking-tighter  ">
                        Purchse Order
                      </h1>
                      <div className="mt-4">
                        <h3>{formatPONumber(po.poNo, po.year)}</h3>
                      </div>
                      <div className="">
                        <h3>PO Date: {po.orderDate.toLocaleDateString()}</h3>
                      </div>
                    </div>
                  </div>
                </Heading>
              ) : (
                <SmallHeading></SmallHeading>
              )
            }
            onResize={() => {
              setPerPage((perPage) => {
                let clone = perPage.slice();
                clone[index] -= 1;
                clone[index + 1] = clone[index + 1] || 0;
                clone[index + 1] += 1;

                return clone;
              });
            }}
            table={
              <PurchaseOrderPageTable
                items={group}
                totals={totals}
                lastIndex={
                  index + 1 === list.length ? true : false
                }></PurchaseOrderPageTable>
            }
            footer={
              <Footer
                lastIndex={index + 1 === list.length ? true : false}
                notes={po.notes}></Footer>
            }></A4Page>
        );
      })}

      <div className="w-[210mm] bg-white h-[297mm] print:size-[A4] text-black relative ">
        <SmallHeading></SmallHeading>
        <div className="flex flex-col h-full">
          <div className="p-8   pt-28 flex-1">
            {purchaseOrderTerms.map((terms, index) => {
              return (
                <div className="" key={index}>
                  <h1 className="font-bold">
                    {index + 1} {terms.section}:
                  </h1>
                  {terms.points.map((point, pointIndex) => {
                    return (
                      <p key={pointIndex}>
                        {index + 1}.{pointIndex + 1} {point}
                      </p>
                    );
                  })}
                </div>
              );
            })}
          </div>
          <Footer></Footer>
        </div>
      </div>
    </div>
  );
};

export default PurchaseOrderPage;

//  <div className="w-[210mm] h-[297mm] max-h-[297mm] print:size-[A4] bg-white text-black  border-8 ">
//    <SmallHeading></SmallHeading>
//    <div className="border-8 border-red-300">
//      <div className="p-8 h-calc-[297mm - (80px)]">
//        {/* {purchaseOrderTerms.map((terms, index) => {
//               return (
//                 <div className="" key={index}>
//                   <h1 className="font-bold">
//                     {index + 1} {terms.section}:
//                   </h1>
//                   {terms.points.map((point, pointIndex) => {
//                     return (
//                       <p key={pointIndex}>
//                         {index + 1}.{pointIndex + 1} {point}
//                       </p>
//                     );
//                   })}
//                 </div>
//               );
//             })} */}
//      </div>
//      <Footer></Footer>
//    </div>
//    {/* <SmallHeading></SmallHeading>
//         <div className="flex flex-col h-full ">
//           <div className="p-8 flex-1">
//             {purchaseOrderTerms.map((terms, index) => {
//               return (
//                 <div className="" key={index}>
//                   <h1 className="font-bold">
//                     {index + 1} {terms.section}:
//                   </h1>
//                   {terms.points.map((point, pointIndex) => {
//                     return (
//                       <p key={pointIndex}>
//                         {index + 1}.{pointIndex + 1} {point}
//                       </p>
//                     );
//                   })}
//                 </div>
//               );
//             })}
//           </div>
//           <Footer></Footer>
//         </div> */}
//  </div>;
