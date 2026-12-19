export const ORDER_REFRESH_MS = 5000;

export function orderProgress(order: {
  status: string;
  quantity: number;
  completed_quantity?: number | null;
  remaining_quantity?: number | null;
}) {
  const { quantity, completed_quantity: done, remaining_quantity: remaining } = order;
  const known = Number.isSafeInteger(quantity) && quantity > 0 &&
    Number.isSafeInteger(done) && Number.isSafeInteger(remaining) &&
    done! >= 0 && remaining! >= 0 && done! + remaining! === quantity;
  const visibleStatuses = new Set([
    "pending", "processing", "in_progress", "inprogress", "submitted",
    "partial", "cancelled", "canceled", "refunded", "needs_review",
  ]);
  return {
    known,
    // A rounded 100% must never be displayed while units remain undelivered.
    percent: known ? Number(BigInt(done!) * 10000n / BigInt(quantity)) / 100 : null,
    showBar: visibleStatuses.has(order.status),
  };
}
