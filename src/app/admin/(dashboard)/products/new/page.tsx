import Link from "next/link";

import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth";

export default async function NewProductPage() {
  await requireAdmin();

  return (
    <div className="space-y-5">
      <div>
        <Link href="/admin/products" className="text-sm text-ink/55 hover:text-brand-dark">
          ← Products
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Add a product</h1>
        <p className="mt-1 text-sm text-ink/60">
          It appears in the shop as soon as you save it with “Visible in the shop” ticked.
        </p>
      </div>

      <ProductForm />
    </div>
  );
}
