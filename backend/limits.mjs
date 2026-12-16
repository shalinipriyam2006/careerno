import mongoose from "mongoose";
// Conservative shared counts across processes. Failed calls consume budget.
const Budget = mongoose.model(
  "Budget",
  new mongoose.Schema({ _id: String, used: Number }),
);
export async function reserve(provider) {
  const search = provider === "search";
  const limit = Number(
    search
      ? process.env.SEARCH_MONTHLY_LIMIT || 900
      : process.env.AI_DAILY_LIMIT || 15,
  );
  const id = provider + new Date().toISOString().slice(0, search ? 7 : 10);
  const row = await Budget.findByIdAndUpdate(
    id,
    { $inc: { used: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  if (!Number.isSafeInteger(limit) || row.used > limit)
    throw Error("Limit reached");
}
