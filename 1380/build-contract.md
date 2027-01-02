# Build contract: #1380 multi-advisor social post scheduling (proposal, A recommended)

Issue: [#1380](https://github.com/kartboy16/content-library/issues/1380)

Mock hub: https://kartboy16.github.io/fc-mocks/1380/
Recommended mock, A: https://kartboy16.github.io/fc-mocks/1380/a-one-time.html

Status: **proposal**, waiting for Alex to pick a direction. Not agent-ready.

## Problem in one sentence
Alex: "When sending html post to multiple advisors, I need to be able to schedule the social post for a later date. Can you mock some solutions?"

## Current behaviour (content-library main)
- The admin send is `imports/features/send-to-multiple-advisors/ui/SendToMultipleAdvisorsModal.jsx`, opened from the Content tab share menu, **Send to multiple advisors** (#824, category filters #827).
- **Publish** is Now or Schedule, with one shared Website time for every selected advisor. The date and time inputs use the browser's local clock (`fromDateTimeInputs`), and the summary does not name a time zone.
- **Send as a social post** has shared copy only. There is no separate social time.
- In `server/processSend.js`, social follows the Website publish time. On WordPress it is stored as `pendingSocial` for 5 minutes after the article is live. On other sites `scheduleSocialPostHelper` uses `publishAt`.
- Social approval is off by default (`AdvisorPreferences.socialApproval`). When it is on, the queue row is `pending_approval`. The scheduler only posts approved rows whose `scheduledAt` has arrived. A late approval stays eligible, so the post goes out on the next scheduler run. That is a hold, not a skip.
- The Content Calendar (`imports/ui/Calendar.jsx`) shows social rows, including **Pending approval**. Scheduled social posts can be edited in `ScheduledPostEditDialog.jsx` and cancelled while pending or pending approval.
- Time zone convention is `ADVISOR_TIME_ZONE = 'America/Vancouver'` in `imports/utils/advisorDateTime.js`. No per-advisor time zone is stored.
- Each confirmed send is one `multi_advisor_sends` document, with per-advisor results. There is no later batch editor for social times.

## Directions
| Direction | Approach | Agent time |
|---|---|---|
| **A (recommended)** | One social time for the whole send, separate from the Website publish time. Change or cancel later for the batch or one advisor. | **4.5–6 h** |
| B | Same controls, plus spreading social posts evenly across a window. | **6–8 h** |
| C | A default social time, then a per-advisor time on Review. | **5.5–7.5 h** |

## Recommended direction A
### Send
- Under **Send as a social post**, add **When should the social post go out?**
- **Post now** is the default and keeps today's behaviour.
- **Schedule for later** shows social date, social time, and a time zone choice.
- Default zone: **Admin time · Pacific Time (PT)**. The same moment is used for every advisor.
- Optional: **Each advisor's local time**. The picked clock time is read in each advisor's zone. This needs a stored advisor zone, which does not exist today, so v1 should stay on PT unless Alex wants that field.
- The plan table shows each advisor's social time in PT, and the advisor's local time when that zone differs. Sample zones in the mock are illustrative.

### Review and batch
- Review repeats the Website time, the social choice, and each advisor's social time, zone and approval state.
- After confirm, the batch view lists each advisor. The admin can change the social time or cancel the social post for the whole batch or for one advisor. Website posts are not changed.
- Cancelling is allowed while the social post is pending or pending approval, matching today's cancel rule.

### Advisor calendar
- A scheduled social post appears on that advisor's Content Calendar and scheduled list, with **Scheduled** or **Pending approval**, and a note that it came from a multi-advisor send.
- Times are shown in PT, the calendar's zone today.

### Approval
- Advisors with social approval on must approve before the post can go out.
- Default if approval is still missing at the scheduled time: **Hold and post when approved**, which matches today's scheduler.
- Alternative on the same control: **Skip that advisor's social post and notify the admin**.
- A rejected post does not go out.

### Validation
- Block a social time in the past.
- Block a social time less than 15 minutes from now.
- Block a social time before the Website publish time, because the social link needs the article.
- Warn, but do not block, when an advisor must approve and the social time is less than 24 hours away.
- **Post now** stays available.

## Other directions
- **B:** adds **Spread posts across a window** (2 hours, 3 hours, 6 hours or 1 day). Advisors are spaced evenly from the chosen start time, in list order. Same approval, zone, calendar and edit rules as A.
- **C:** uses A's default time, and Review lets the admin set a different social time per advisor before sending.

## Email option
Yes for approval: send the existing social approval email when the batch is scheduled, and a reminder 24 hours before that advisor's social time if it is still waiting. A heads-up email to advisors who do not need approval is optional and not recommended for v1, because the post already appears on their calendar.

## Defaults for Alex to OK
1. **Post now** stays the default for the social post.
2. One social time for the whole send, in Pacific Time (PT), labelled on the picker.
3. Show each advisor's local time only as a comparison. Do not schedule in each advisor's local zone in v1, because advisor time zones are not stored.
4. The social time cannot be before the Website publish time.
5. Block past times and times less than 15 minutes away.
6. If approval is still missing at the scheduled time, hold the post and send it when approved.
7. Approval reminder emails are on for advisors who must approve. No heads-up email for advisors who do not need approval.
8. After sending, the admin can change or cancel the social post for the batch or for one advisor, until it goes out. Website posts stay.

## In scope
- Social timing on the multi-advisor send, review, batch edit and cancel, advisor calendar status, approval hold, validation, and the approval reminder if accepted.

## Out of scope
- Changing the social-only **Post for multiple advisors** tab.
- Storing advisor time zones, unless Alex asks for local-time scheduling.
- Production deployment.

## Estimate (real agent time: cloud build + FC Tester + fix loop)
| Direction | Cloud build | FC Tester + fixes | Total |
|---|---|---|---|
| **A (recommended)** | 3–4 h | 1.5–2 h | **4.5–6 h** |
| B | 4–5.5 h | 2–2.5 h | **6–8 h** |
| C | 3.5–5 h | 2–2.5 h | **5.5–7.5 h** |
