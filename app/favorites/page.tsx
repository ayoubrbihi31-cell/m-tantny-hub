import { getProducts } from "@/lib/products";
import { Favorites } from "@/components/shop";

export const dynamic = "force-dynamic";
export default async function Page() {
  return <div className="wrap"><h1 className="title">المفضلة</h1><Favorites all={await getProducts()} /></div>;
}
