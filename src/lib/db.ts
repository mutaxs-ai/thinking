import { createHash } from "node:crypto";
import { Pool } from "pg";

// 모두의 투표·의견을 담는 데이터베이스 (Neon Postgres, 싱가포르).
// Vercel에서 Neon을 연결하면 DATABASE_URL이 자동으로 들어온다. 없으면 앱은 예전처럼 내 기기에만 저장한다.
// 미리보기 배포가 진짜 데이터를 건드리지 않게, 미리보기에서는 연결하지 않는다.
const url = process.env.VERCEL_ENV === "preview" ? undefined : process.env.DATABASE_URL;

const SCHEMA = `
begin;
select pg_advisory_xact_lock(727001);
create table if not exists votes (
  topic_id text not null,
  device text not null,
  side text not null check (side in ('pro', 'con')),
  created_at timestamptz not null default now(),
  primary key (topic_id, device)
);
create index if not exists votes_device on votes (device);
create table if not exists opinions (
  id uuid primary key,
  topic_id text not null,
  device text not null,
  author text not null,
  side text not null check (side in ('pro', 'con')),
  body text not null,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists opinions_topic on opinions (topic_id, created_at desc);
create index if not exists opinions_device on opinions (device, created_at desc);
create table if not exists likes (
  opinion_id uuid not null references opinions (id) on delete cascade,
  device text not null,
  primary key (opinion_id, device)
);
create table if not exists reports (
  opinion_id uuid not null references opinions (id) on delete cascade,
  device text not null,
  created_at timestamptz not null default now(),
  primary key (opinion_id, device)
);
create table if not exists blocks (
  device text not null,
  blocked text not null,
  primary key (device, blocked)
);
commit;
`;

let pool: Pool | undefined;
let ready: Promise<unknown> | undefined;

/** 표가 없으면 처음 한 번 만들고 쿼리를 실행한다 */
export async function query<T extends object>(sql: string, params: unknown[] = []): Promise<T[]> {
  if (!pool) {
    pool = new Pool({ connectionString: url, max: 3, idleTimeoutMillis: 5_000, connectionTimeoutMillis: 10_000 });
    // 쉬던 연결이 끊겨도 서버가 죽지 않게 한다 (다음 요청에서 새로 연결됨)
    pool.on("error", (e) => console.error("db idle error", e));
  }
  ready ??= pool.query(SCHEMA).catch((e) => {
    ready = undefined;
    throw e;
  });
  await ready;
  return (await pool.query(sql, params)).rows as T[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** 요청을 보낸 기기. 기기 열쇠 원본은 저장하지 않고 해시만 쓴다. */
function deviceOf(req: Request) {
  const key = req.headers.get("x-device");
  return isUuid(key) ? createHash("sha256").update(key.toLowerCase()).digest("hex") : null;
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new ApiError(400, "bad json");
  return body;
}

async function run(req: Request, fn: (device: string | null) => Promise<unknown>) {
  const device = deviceOf(req);
  const headers = { "cache-control": "no-store" };
  if (!url) return Response.json({ error: "off" }, { status: 503, headers });
  try {
    return Response.json(await fn(device), { headers });
  } catch (e) {
    if (e instanceof ApiError) return Response.json({ error: e.message }, { status: e.status, headers });
    console.error(e);
    return Response.json({ error: "server" }, { status: 500, headers });
  }
}

/** 누구나 부를 수 있는 API */
export const publicApi = run;

/** 이용약관에 동의해 기기 열쇠가 있는 사용자만 부를 수 있는 API */
export function deviceApi(req: Request, fn: (device: string) => Promise<unknown>) {
  return run(req, (device) => {
    if (!device) throw new ApiError(401, "no device");
    return fn(device);
  });
}
