import { ApiError, deviceApi, isUuid, query, readJson } from "@/lib/db";
import { NICKNAME_MAX, OPINION_MAX, type SharedOpinion } from "@/lib/topics";

const PER_10_MIN = 10;

// 의견 쓰기. 어느 쪽인지는 저장된 투표에서 가져온다.
// id는 기기에서 만든다: 전송이 끊겨 다시 보내도 같은 의견이 두 번 올라가지 않는다.
export function POST(req: Request) {
  return deviceApi(req, async (device) => {
    const { id, topicId, text, author } = await readJson(req);
    const body = typeof text === "string" ? text.trim() : "";
    const name = (typeof author === "string" && author.trim()) || "익명";
    if (!isUuid(id) || typeof topicId !== "string") throw new ApiError(400, "id");
    if (!body || body.length > OPINION_MAX || name.length > NICKNAME_MAX) throw new ApiError(400, "length");

    const [vote] = await query<{ side: string }>("select side from votes where topic_id = $1 and device = $2", [topicId, device]);
    if (!vote) throw new ApiError(403, "vote first");
    const [recent] = await query<{ n: number }>(
      "select count(*)::int as n from opinions where device = $1 and id <> $2 and created_at > now() - interval '10 minutes'",
      [device, id],
    );
    if (recent.n >= PER_10_MIN) throw new ApiError(429, "too many");

    await query(
      `insert into opinions (id, topic_id, device, author, side, body)
       values ($1, $2, $3, $4, $5, $6) on conflict do nothing`,
      [id, topicId, device, name, vote.side, body],
    );
    const [opinion] = await query<SharedOpinion>(
      `select id, author, side, body as text, created_at as "createdAt", hidden, true as mine, 0 as likes, false as liked
       from opinions where id = $1 and device = $2`,
      [id, device],
    );
    if (!opinion) throw new ApiError(409, "id taken");
    return { opinion };
  });
}
