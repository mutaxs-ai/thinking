import { publicApi, query } from "@/lib/db";
import type { Side } from "@/lib/topics";

// 홈 화면용: 주제마다 참여 수, 그리고 내가 답한 주제의 결과.
// 답하기 전에는 결과를 숨기는 원칙대로, 긍정/부정 수는 내가 답한 주제만 보낸다.
export function GET(req: Request) {
  return publicApi(req, async (device) => {
    const [votes, opinions, mine] = await Promise.all([
      query<{ topic_id: string; n: number }>("select topic_id, count(*)::int as n from votes group by topic_id"),
      query<{ topic_id: string; n: number }>(
        "select topic_id, count(*)::int as n from opinions where not hidden group by topic_id",
      ),
      device
        ? query<{ topic_id: string; side: Side; pro: number; con: number }>(
            `select m.topic_id, m.side,
                    (count(*) filter (where a.side = 'pro'))::int as pro,
                    (count(*) filter (where a.side = 'con'))::int as con
             from votes m join votes a on a.topic_id = m.topic_id
             where m.device = $1 group by m.topic_id, m.side`,
            [device],
          )
        : [],
    ]);
    const totals: Record<string, { votes: number; opinions: number }> = {};
    for (const v of votes) totals[v.topic_id] = { votes: v.n, opinions: 0 };
    for (const o of opinions) (totals[o.topic_id] ??= { votes: 0, opinions: 0 }).opinions = o.n;
    return {
      totals,
      results: Object.fromEntries(mine.map((m) => [m.topic_id, { side: m.side, pro: m.pro, con: m.con }])),
    };
  });
}
