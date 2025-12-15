// scripts/main.ts
import { system, world } from "@minecraft/server";
import { HttpRequest, HttpHeader, HttpRequestMethod, http } from "@minecraft/server-net";
var INSERT_URL = "http://127.0.0.1:3000/db/insert";
async function postPlayerStats() {
  const req = new HttpRequest(INSERT_URL);
  req.method = HttpRequestMethod.Post;
  req.headers = [new HttpHeader("Content-Type", "application/json")];
  req.body = JSON.stringify({
    table: "player_stats",
    data: {
      uuid: "I' am sapi",
      kills: 217,
      deaths: 0
    }
  });
  req.timeout = 10;
  try {
    const res = await http.request(req);
    console.warn(`[net] status=${res.status}`, res.body);
  } catch (error) {
    console.error("[net] request failed", error);
  }
}
system.runTimeout(() => {
  world.sendMessage(`\u5DF2\u53D1\u9001\u8BF7\u6C42`);
  postPlayerStats();
}, 200);

//# sourceMappingURL=../debug/main.js.map
