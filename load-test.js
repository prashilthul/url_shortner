import http from "k6/http";
import { check } from "k6";

const BASE = __ENV.BASE_URL || "http://localhost:3000";
const SHORTCODE = __ENV.SHORTCODE || "";

export const options = {
  vus: Number(__ENV.VUS || 50),
  duration: __ENV.DURATION || "30s",
  thresholds: {
    http_req_duration: ["p(95)<500"],
  },
};

export default function () {
  // Core SLA: the short-link redirect. Set SHORTCODE to a real code you created.
  if (SHORTCODE) {
    const res = http.get(`${BASE}/${SHORTCODE}`, { redirects: 0 });
    check(res, { "redirect ok (302/200)": (r) => r.status === 302 || r.status === 200 });
  }

  // Auth-free endpoint that also hits the DB (handy for a quick smoke test).
  const health = http.get(`${BASE}/api/health`);
  check(health, { "health ok": (r) => r.status === 200 });
}
