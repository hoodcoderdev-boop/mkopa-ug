import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/admin/product-form";
import { SubmitButton } from "@/components/submit-button";
import { btnQuiet } from "@/components/ui";
import { deleteProductAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { getProductById } from "@/lib/data";
import { formatDate } from "@/lib/format";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  return (
    <div className="space-y-5">
      <div>
        <Link href="/admin/products" className="text-sm text-ink/55 hover:text-brand-dark">
          ← Products
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{product.name}</h1>
        <p className="mt-1 text-sm text-ink/60">
          Last updated {formatDate(product.updated_at)} ·{" "}
          <Link href={`/products/${product.slug}`} className="font-semibold text-brand-dark">
            see it in the shop
          </Link>
        </p>
      </div>

      <ProductForm product={product} />

      <section className="rounded-card border border-rose-200 bg-rose-50/60 p-5">
        <h2 className="text-sm font-bold uppercase tracking-wide text-rose-800">Delete</h2>
        <p className="mt-2 max-w-xl text-sm text-rose-900/80">
          Deleting removes the product for good. Orders already placed keep their own copy of the
          name and price. Tick the box and press delete to confirm.
        </p>
        <form action={deleteProductAction} className="mt-4 flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={product.id} />
          <label className="flex items-center gap-2 text-sm font-medium text-rose-900">
            <input
              type="checkbox"
              name="confirm"
              value="delete"
              className="h-4 w-4 rounded border-rose-300 text-rose-600 focus:ring-rose-500"
            />
            I understand this cannot be undone
          </label>
          <SubmitButton className={`${btnQuiet} border-rose-300 text-rose-700`} pendingLabel="Deleting…">
            Delete product
          </SubmitButton>
        </form>
      </section>
    </div>
  );
}
