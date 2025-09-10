import { db } from "../prisma/db";

async function main() {
  const cutoff = new Date(Date.now() - 1000 * 60 * 60 * 24 * 7); // 7 days
  const drafts = await db.purchaseOrder.findMany({
    where: { status: "DRAFT", createdAt: { lt: cutoff } },
    include: { items: { select: { id: true } } },
  });
  const toDelete = drafts.filter((d) => d.items.length === 0).map((d) => d.id);
  if (toDelete.length) {
    await db.purchaseOrder.deleteMany({ where: { id: { in: toDelete } } });
  }
  console.log(`Deleted ${toDelete.length} empty drafts.`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
