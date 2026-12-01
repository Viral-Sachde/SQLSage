import type { Index, SchemaSnapshot, Table } from "@sqlsage/shared";

type Col = [name: string, type: string, flags?: "pk" | "nn"];

function table(name: string, rows: number, bytesPerRow: number, cols: Col[], comment: string | null = null): Table {
  return {
    id: `public.${name}`,
    schema: "public",
    name,
    estimatedRows: rows,
    sizeBytes: rows * bytesPerRow + 8192,
    comment,
    primaryKey: cols.filter((c) => c[2] === "pk").map((c) => c[0]),
    columns: cols.map(([n, t, f]) => ({
      name: n, dataType: t, nullable: !f, isPrimaryKey: f === "pk", defaultValue: null, comment: null,
    })),
  };
}

const idx = (table: string, columns: string[], primary = false): Index => ({
  name: `${table}_${columns.join("_")}_${primary ? "pkey" : "idx"}`,
  table: `public.${table}`, columns, unique: primary, primary, method: "btree",
});

/** Demo snapshot used when no SQLsage server is connected. Nothing here touches a database. */
export const demoSnapshot: SchemaSnapshot = {
  engine: "postgres",
  database: "demo_saas",
  capturedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  tables: [
    table("plans", 4, 96, [["id", "integer", "pk"], ["name", "text", "nn"], ["price_cents", "integer", "nn"], ["interval", "text", "nn"]]),
    table("accounts", 1204, 220, [["id", "uuid", "pk"], ["name", "text", "nn"], ["plan_id", "integer"], ["created_at", "timestamp with time zone", "nn"]]),
    table("users", 9830, 180, [["id", "uuid", "pk"], ["account_id", "uuid", "nn"], ["email", "text", "nn"], ["role", "text"], ["last_seen_at", "timestamp with time zone"]]),
    table("customers", 5412, 240, [["id", "uuid", "pk"], ["account_id", "uuid", "nn"], ["name", "text", "nn"], ["email", "text"], ["country", "text"]]),
    table("subscriptions", 4960, 160, [["id", "uuid", "pk"], ["customer_id", "uuid", "nn"], ["plan_id", "integer", "nn"], ["status", "text", "nn"], ["trial_started_at", "timestamp with time zone"], ["canceled_at", "timestamp with time zone"]]),
    table("invoices", 61204, 140, [["id", "uuid", "pk"], ["customer_id", "uuid", "nn"], ["amount_cents", "integer", "nn"], ["currency", "text", "nn"], ["issued_at", "timestamp with time zone", "nn"], ["paid_at", "timestamp with time zone"]]),
    table("payments", 59877, 120, [["id", "uuid", "pk"], ["invoice_id", "uuid", "nn"], ["provider", "text", "nn"], ["status", "text", "nn"], ["settled_at", "timestamp with time zone"]]),
    table("events", 8214330, 210, [["id", "bigint", "pk"], ["account_id", "uuid"], ["user_id", "uuid"], ["type", "text", "nn"], ["created_at", "timestamp with time zone", "nn"]]),
    table("audit_log", 320118, 260, [["actor", "text"], ["action", "text"], ["target", "text"], ["createdAt", "timestamp with time zone"]]),
    table("feature_flags", 37, 120, [["key", "text", "pk"], ["enabled", "boolean", "nn"], ["rollout_pct", "integer"]]),
  ],
  foreignKeys: [
    { name: "accounts_plan_id_fkey", fromTable: "public.accounts", fromColumns: ["plan_id"], toTable: "public.plans", toColumns: ["id"] },
    { name: "users_account_id_fkey", fromTable: "public.users", fromColumns: ["account_id"], toTable: "public.accounts", toColumns: ["id"] },
    { name: "customers_account_id_fkey", fromTable: "public.customers", fromColumns: ["account_id"], toTable: "public.accounts", toColumns: ["id"] },
    { name: "subscriptions_customer_id_fkey", fromTable: "public.subscriptions", fromColumns: ["customer_id"], toTable: "public.customers", toColumns: ["id"] },
    { name: "subscriptions_plan_id_fkey", fromTable: "public.subscriptions", fromColumns: ["plan_id"], toTable: "public.plans", toColumns: ["id"] },
    { name: "invoices_customer_id_fkey", fromTable: "public.invoices", fromColumns: ["customer_id"], toTable: "public.customers", toColumns: ["id"] },
    { name: "payments_invoice_id_fkey", fromTable: "public.payments", fromColumns: ["invoice_id"], toTable: "public.invoices", toColumns: ["id"] },
  ],
  indexes: [
    idx("plans", ["id"], true), idx("accounts", ["id"], true), idx("users", ["id"], true), idx("customers", ["id"], true),
    idx("subscriptions", ["id"], true), idx("invoices", ["id"], true), idx("payments", ["id"], true), idx("events", ["id"], true),
    idx("feature_flags", ["key"], true),
    idx("users", ["account_id"]), idx("customers", ["account_id"]), idx("subscriptions", ["customer_id"]),
    idx("payments", ["invoice_id"]), idx("events", ["created_at"]),
  ],
};
