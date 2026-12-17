import { cases, db, type CaseRow } from "@MerkleLab/db";
import { invoke } from "@tauri-apps/api/core";
import { save } from "@tauri-apps/plugin-dialog";
import { desc, eq } from "drizzle-orm";
import { Data, Effect } from "effect";
import { z } from "zod";

export type { CaseRow };

export class CaseError extends Data.TaggedError("CaseError")<{ message: string }> {}

export const MAX_ITEMS = 16;

const Items = z
  .array(z.string().max(200, "Items must be 200 characters or less"))
  .min(1, "A case needs at least one item")
  .max(MAX_ITEMS, `A case can hold at most ${MAX_ITEMS} items`);

export const CaseInput = z.object({
  name: z.string().trim().min(1, "Give the case a name").max(60, "Case name is too long (max 60)"),
  items: Items,
  baseline: Items.nullable(),
});
export type CaseInput = z.infer<typeof CaseInput>;

const CaseFile = CaseInput.extend({
  app: z.literal("merklelab", "This file was not exported from MerkleLab"),
  version: z.literal(1, "Unsupported case file version"),
});

export const inDesktop = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

function query<A>(message: string, run: () => PromiseLike<A>) {
  if (!inDesktop()) {
    return Effect.fail(new CaseError({ message: "Saving needs the desktop app (npm run desktop:dev)" }));
  }
  return Effect.tryPromise({ try: async () => run(), catch: () => new CaseError({ message }) });
}

function parse<T>(schema: z.ZodType<T>, data: unknown) {
  const result = schema.safeParse(data);
  if (result.success) return Effect.succeed(result.data);
  return Effect.fail(new CaseError({ message: result.error.issues[0]?.message ?? "Invalid case data" }));
}

export const listCases = query("Could not load saved cases", () =>
  db.select().from(cases).orderBy(desc(cases.updatedAt)),
);

export const saveCase = (input: CaseInput, id?: string | null) =>
  Effect.gen(function* () {
    const data = yield* parse(CaseInput, input);
    const now = Date.now();

    if (id) {
      yield* query("Could not save the case", () =>
        db.update(cases).set({ ...data, updatedAt: now }).where(eq(cases.id, id)),
      );
      return id;
    }

    const newId = crypto.randomUUID();
    yield* query("Could not save the case", () =>
      db.insert(cases).values({ id: newId, ...data, createdAt: now, updatedAt: now }),
    );
    return newId;
  });

export const duplicateCase = (row: CaseRow) =>
  saveCase({ name: `${row.name} copy`.slice(0, 60), items: row.items, baseline: row.baseline });

export const deleteCase = (id: string) =>
  query("Could not delete the case", () => db.delete(cases).where(eq(cases.id, id)));

export const importCase = (text: string) =>
  Effect.gen(function* () {
    const json = yield* Effect.try({
      try: () => JSON.parse(text) as unknown,
      catch: () => new CaseError({ message: "That file is not valid JSON" }),
    });
    const { app: _app, version: _version, ...input } = yield* parse(CaseFile, json);
    return input;
  });

export const exportCase = (input: CaseInput) =>
  Effect.gen(function* () {
    const data = yield* parse(CaseInput, input);
    const contents = JSON.stringify({ app: "merklelab", version: 1, ...data }, null, 2);
    const fileName = `${data.name.replace(/[^\w-]+/g, "-").toLowerCase()}.merkle.json`;

    if (!inDesktop()) {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
      link.download = fileName;
      link.click();
      return true;
    }

    const path = yield* Effect.tryPromise({
      try: () => save({ defaultPath: fileName, filters: [{ name: "MerkleLab case", extensions: ["json"] }] }),
      catch: () => new CaseError({ message: "Could not open the save dialog" }),
    });
    if (!path) return false;

    yield* Effect.tryPromise({
      try: () => invoke("write_file", { path, contents }),
      catch: () => new CaseError({ message: "Could not write the file" }),
    });
    return true;
  });

export type Result<A> = { ok: true; value: A } | { ok: false; error: string };

export const run = <A>(effect: Effect.Effect<A, CaseError>): Promise<Result<A>> =>
  Effect.runPromise(
    effect.pipe(
      Effect.match({
        onSuccess: (value): Result<A> => ({ ok: true, value }),
        onFailure: (error): Result<A> => ({ ok: false, error: error.message }),
      }),
    ),
  );
