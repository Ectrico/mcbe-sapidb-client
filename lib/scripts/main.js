import { system, world } from "@minecraft/server";
import { HttpRequest, HttpHeader, HttpRequestMethod, http } from "@minecraft/server-net";
const INSERT_URL = "http://127.0.0.1:3000/db/insert";
function postPlayerStats() {
    return __awaiter(this, void 0, void 0, function* () {
        const req = new HttpRequest(INSERT_URL);
        req.method = HttpRequestMethod.Post;
        req.headers = [new HttpHeader("Content-Type", "application/json")];
        req.body = JSON.stringify({
            table: "player_stats",
            data: {
                uuid: "I' am sapi",
                kills: 217,
                deaths: 0,
            },
        });
        req.timeout = 10; // seconds before the request is abandoned
        try {
            const res = yield http.request(req);
            console.warn(`[net] status=${res.status}`, res.body);
        }
        catch (error) {
            console.error("[net] request failed", error);
        }
    });
}
// Run once on startup as an example.
system.runTimeout(() => {
    world.sendMessage(`已发送请求`);
    postPlayerStats();
}, 200);
//# sourceMappingURL=main.js.map