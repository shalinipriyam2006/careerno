import mongoose from "mongoose";
const { Schema } = mongoose;
const workspace = new Schema(
  {
    person: Schema.Types.Mixed,
    research: [Schema.Types.Mixed],
    active: Number,
    versions: [String],
    jobs: [Schema.Types.Mixed],
    tasks: [Schema.Types.Mixed],
    sheets: [Schema.Types.Mixed],
    interviews: [Schema.Types.Mixed],
    attempts: [Schema.Types.Mixed],
    messages: [Schema.Types.Mixed],
    analysis: Schema.Types.Mixed,
    matches: [Schema.Types.Mixed],
    draft: String,
    paused: Boolean,
    code: Schema.Types.Mixed,
    settings: Schema.Types.Mixed,
    notes: Schema.Types.Mixed,
  },
  { _id: false, minimize: false },
);
export const User = mongoose.model(
  "User",
  new Schema(
    {
      email: { type: String, unique: true, required: true },
      password: String,
      recovery: String,
      revision: { type: Number, default: 0 },
      session: String,
      expires: Date,
      state: workspace,
    },
    { timestamps: true, minimize: false },
  ),
);
let connection;
export async function db() {
  if (!process.env.MONGODB_URI) throw Error();
  return (connection ??= mongoose
    .connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 4500,
      maxPoolSize: 5,
    })
    .catch((e) => {
      connection = null;
      throw e;
    }));
}
