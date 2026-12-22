import { ApiError, deviceApi, query, readJson } from "@/lib/db";
import { getTopic } from "@/lib/topics";

// 투표 저장. 한 기기는 한 주제에 한 번만 답할 수 있고, 먼저 저장된 답이 남는다.
// body: { votes: { [주제 id]: "pro" | "con" } }
export function POST(req: Request) {
  return deviceApi(req, async (device) => {
    const { votes } = await readJson(req);
    if (!votes || typeof votes !== "object") throw new ApiError(400, "votes");
    const valid = Object.entries(votes).filter(([id, side]) => (side === "pro" || side === "con") && getTopic(id));
    if (valid.length) {
      await query(
        `insert into votes (topic_id, device, side)
         select t, $1, s from unnest($2::text[], $3::text[]) as x(t, s)
         on conflict do nothing`,
        [device, valid.map(([id]) => id), valid.map(([, side]) => side)],
      );
    }
    return { saved: valid.map(([id]) => id) };
  });
}
