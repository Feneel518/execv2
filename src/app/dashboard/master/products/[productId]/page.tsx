import ProductDialog from "@/components/dashboard/products/ProductDialog";
import { listCategories } from "@/lib/actions/CategoryActions";
import { getProduct } from "@/lib/actions/ProductActions";
import { FC } from "react";

interface PageProps {
  params: Promise<{
    productId: string;
  }>;
}

const Page: FC<PageProps> = async ({ params }) => {
  const { productId } = await params;

  const categories = await listCategories();
  const product = await getProduct(productId);
  return (
    <div>
      <ProductDialog
        productId={productId}
        product={product!}
        categories={categories}
      ></ProductDialog>
    </div>
  );
};
export default Page;
