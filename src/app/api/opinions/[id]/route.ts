import { ApiError, deviceApi, isUuid, query, readJson } from "@/lib/db";

const HIDE_AT = 3; // 서로 다른 3명이 신고하면 모두에게서 숨긴다

type Ctx = { params: Promise<{ id: string }> };

// 공감 / 공감 취소 / 신고 / 글쓴이 차단. body: { action }
// 이 주제에 답한 사람만, 남의 의견에만 신고와 차단을 할 수 있다.
export function POST(req: Request, { params }: Ctx) {
  return deviceApi(req, async (device) => {
    const { id } = await params;
    const { action } = await readJson(req);
    if (!isUuid(id)) throw new ApiError(404, "not found");
    const [target] = await query<{ device: string }>(
      `select o.device from opinions o
       join votes v on v.topic_id = o.topic_id and v.device = $2
       where o.id = $1`,
      [id, device],
    );
    if (!target) throw new ApiError(404, "not found");
    const mine = target.device === device;

    if (action === "like") {
      await query("insert into likes (opinion_id, device) values ($1, $2) on conflict do nothing", [id, device]);
    } else if (action === "unlike") {
      await query("delete from likes where opinion_id = $1 and device = $2", [id, device]);
    } else if (action === "report" && !mine) {
      await query("insert into reports (opinion_id, device) values ($1, $2) on conflict do nothing", [id, device]);
      await query(
        "update opinions set hidden = true where id = $1 and (select count(*) from reports where opinion_id = $1) >= $2",
        [id, HIDE_AT],
      );
    } else if (action === "block" && !mine) {
      await query("insert into blocks (device, blocked) values ($1, $2) on conflict do nothing", [device, target.device]);
    } else {
      throw new ApiError(400, "action");
    }
    return { ok: true };
  });
}

// 내 의견 지우기
export function DELETE(req: Request, { params }: Ctx) {
  return deviceApi(req, async (device) => {
    const { id } = await params;
    if (!isUuid(id)) throw new ApiError(404, "not found");
    await query("delete from opinions where id = $1 and device = $2", [id, device]);
    return { ok: true };
  });
}
