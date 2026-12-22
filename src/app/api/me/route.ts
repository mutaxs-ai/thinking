import { deviceApi, query } from "@/lib/db";

// 내 기록 모두 지우기: 이 기기가 남긴 투표, 의견, 공감, 신고, 차단을 서버에서 지운다.
export function DELETE(req: Request) {
  return deviceApi(req, async (device) => {
    await query(
      `with a as (delete from votes where device = $1),
            b as (delete from likes where device = $1),
            c as (delete from reports where device = $1),
            d as (delete from blocks where device = $1 or blocked = $1)
       delete from opinions where device = $1`,
      [device],
    );
    return { ok: true };
  });
}
