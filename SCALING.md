# TONED for 50 gyms

Planning assumption: 100 members per gym = 5,000 members.

## 1. Fix before selling to gym #1
- Turn on Gemini paid billing. Free-tier content is used to improve Google's products, including members' photos and voice.
- Create the RL KV namespace (see wrangler.jsonc). Without it there are no daily limits.
- Coach signup: the "I am a coach" option still creates a client. Coaches must be set by hand.
- Privacy policy, consent for photos/voice, account deletion. Get legal advice on Egypt's data protection law.
- Separate test and live Supabase projects.

## 2. Multi-gym structure (not built yet)
One app and one database, never a copy per gym.
- `gyms(id, name, logo, plan, active)`; `gym_id` on users.
- Roles: platform admin (you) → gym owner → coach → member.
- Owners invite coaches, coaches add members by QR. Nobody picks their own role.
- Row-level security: every read is limited to the user's gym. Test that gym A cannot see gym B.
- Owner dashboard: members, active this week, coaches, members needing follow-up.

## 3. Performance
- Coach screen loads 35 days per client (done). Next: one database summary query, and load detail on tap.
- Cache barcode results in your own `foods` table, and add Egyptian products yourself.
- Compress progress photos (already 1200 px); watch storage and egress.

## 4. Monthly running cost (rough)
| Item | Estimate |
|---|---|
| Supabase Pro | from $25 |
| Cloudflare Workers Paid | about $5 |
| Gemini 3.5 Flash-Lite, 3 requests/member/day, everyone daily | about $540 |
| Same, 1 request/member/day | about $180 |

AI assumes ~1,500 input and ~300 output tokens per request at $0.30 / $2.50 per million. Measure real usage in the pilot. Keep Google Search grounding off (SEARCH unset): beyond 5,000 free a month it is $14 per 1,000 searches.
Add email, domain, error monitoring, backups and your support time.

## 5. Rollout
1. One gym, 4 weeks: check estimate accuracy on real Egyptian meals, and whether members keep logging.
2. Three to five gyms: build the gym structure and owner dashboard, start charging.
3. Up to 50: self-serve gym setup, billing, support process.

Charge per gym per month (tiers by member count) and set the price from pilot costs.
