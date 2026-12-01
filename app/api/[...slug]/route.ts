import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import initialDbData from "@/db.json";

type CollectionItem = Record<string, unknown> & { id?: string | number };
type DbShape = Record<string, CollectionItem[]>;

const DB_PATH = path.join(process.cwd(), "db.json");

const globalForDb = globalThis as unknown as {
  __gracewellDb?: DbShape;
};

function readInitialDb(): DbShape {
  let parsed: Record<string, unknown>;
  try {
    if (fs.existsSync(DB_PATH)) {
      parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as Record<string, unknown>;
    } else {
      parsed = structuredClone(initialDbData) as unknown as Record<string, unknown>;
    }
  } catch {
    parsed = structuredClone(initialDbData) as unknown as Record<string, unknown>;
  }

  const db: DbShape = {};
  for (const [key, value] of Object.entries(parsed)) {
    if (Array.isArray(value)) {
      db[key] = value as CollectionItem[];
    }
  }
  return db;
}

function getDb(): DbShape {
  if (!globalForDb.__gracewellDb) {
    globalForDb.__gracewellDb = readInitialDb();
  }
  return globalForDb.__gracewellDb;
}

function persistDb(db: DbShape) {
  try {
    if (fs.existsSync(DB_PATH)) {
      const original = JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as Record<string, unknown>;
      const merged = { ...original, ...db };
      fs.writeFileSync(DB_PATH, JSON.stringify(merged, null, 2), "utf-8");
    }
  } catch {
    // Read-only filesystem in serverless environments (e.g. Vercel): keep in-memory state.
  }
}

function generateId(): string {
  return Math.random().toString(16).slice(2, 6);
}

function matchesQuery(item: CollectionItem, searchParams: URLSearchParams): boolean {
  for (const [key, value] of searchParams.entries()) {
    if (String(item[key] ?? "") !== value) {
      return false;
    }
  }
  return true;
}

type RouteContext = {
  params: Promise<{ slug: string[] }>;
};

export async function GET(req: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const [collection, id] = slug;
  const db = getDb();

  if (!collection || !(collection in db)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const items = db[collection];

  if (id !== undefined) {
    const found = items.find((item) => String(item.id) === String(id));
    if (!found) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(found);
  }

  const searchParams = req.nextUrl.searchParams;
  if ([...searchParams.keys()].length === 0) {
    return NextResponse.json(items);
  }

  return NextResponse.json(items.filter((item) => matchesQuery(item, searchParams)));
}

export async function POST(req: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const [collection] = slug;
  const db = getDb();

  if (!collection || !(collection in db)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = (await req.json()) as CollectionItem;
  const newItem: CollectionItem = {
    ...body,
    id: body.id ?? generateId(),
  };

  db[collection].push(newItem);
  persistDb(db);

  return NextResponse.json(newItem, { status: 201 });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const [collection, id] = slug;
  const db = getDb();

  if (!collection || !(collection in db) || id === undefined) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const index = db[collection].findIndex((item) => String(item.id) === String(id));
  if (index === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = (await req.json()) as CollectionItem;
  const updated: CollectionItem = {
    ...db[collection][index],
    ...body,
    id: db[collection][index].id,
  };

  db[collection][index] = updated;
  persistDb(db);

  return NextResponse.json(updated);
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const [collection, id] = slug;
  const db = getDb();

  if (!collection || !(collection in db) || id === undefined) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const index = db[collection].findIndex((item) => String(item.id) === String(id));
  if (index === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = (await req.json()) as CollectionItem;
  const replaced: CollectionItem = {
    ...body,
    id: db[collection][index].id,
  };

  db[collection][index] = replaced;
  persistDb(db);

  return NextResponse.json(replaced);
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const [collection, id] = slug;
  const db = getDb();

  if (!collection || !(collection in db) || id === undefined) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const index = db[collection].findIndex((item) => String(item.id) === String(id));
  if (index === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [removed] = db[collection].splice(index, 1);
  persistDb(db);

  return NextResponse.json(removed);
}
