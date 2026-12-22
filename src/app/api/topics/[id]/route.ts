import { ApiError, deviceApi, query } from "@/lib/db";
import type { SharedOpinion } from "@/lib/topics";

// 한 주제의 의견 목록. 먼저 답한 사람에게만 보여 준다.
// 신고가 모여 숨겨진 의견, 내가 신고한 의견, 내가 차단한 사람의 의견은 빠진다 (내 의견은 숨겨졌어도 나에게는 보임).
export function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return deviceApi(req, async (device) => {
    const { id } = await params;
    const [voted] = await query("select 1 from votes where topic_id = $1 and device = $2", [id, device]);
    if (!voted) throw new ApiError(403, "vote first");
    const opinions = await query<SharedOpinion>(
      `select o.id, o.author, o.side, o.body as text, o.created_at as "createdAt", o.hidden,
              o.device = $2 as mine,
              (select count(*)::int from likes l where l.opinion_id = o.id) as likes,
              exists (select 1 from likes l where l.opinion_id = o.id and l.device = $2) as liked
       from opinions o
       where o.topic_id = $1
         and (o.device = $2 or (
           not o.hidden
           and not exists (select 1 from reports r where r.opinion_id = o.id and r.device = $2)
           and not exists (select 1 from blocks b where b.device = $2 and b.blocked = o.device)
         ))
       order by o.created_at desc
       limit 300`,
      [id, device],
    );
    return { opinions };
  });
}
