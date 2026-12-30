# reachOut · Service quality and competitor benchmarks

For the [shared chat turn](../04-engineering/API_SPECIFICATIONS.md#first-chat-workflow), record time to first text, total delay, retrieval quality, verified actions and cost separately. A completed stream cannot prove that a booking was saved. Today the keyword handler reports total elapsed time only. Establish a separate baseline with the first model call and repeat on speech.

**23 December 2026 · Product and operations plan.** The promise is simple. A caller can finish in a supported language, reach a person when needed, and rely on the time and outcome they were given. An owner can check what happened and get help when something went wrong.

**Measurement boundary.** [Saved employee settings](../../PROGRESS.md#phase-2) establish configuration only. A text rehearsal, a selected voice or an empty results screen supplies no evidence for call quality, latency, qualification or cost.

**Chat readiness.** Compare the same [reviewed questions](../06-planning/MANUAL_TESTING.md#chat-acceptance) by language and revision. Count supported answers, missed sources, correct tool choices, confirmed bookings and duplicate events. Record first text, total response time and cost. Report blocked cases separately. Any critical privacy failure, invented commitment or unauthorized write blocks approval.

**F07.2 comparison.** The current display measures total chat time only. Begin recording expected answers and costs in [Stage 1](../../FEATURE_LIST.md#72-business-knowledge). Keep the Stage 3 baseline for the Stage 7 decision. Run the [retrieval experiment](../04-engineering/SYSTEM_DESIGN.md#phase-4-retrieval-experiment) on the same reviewed questions. Report how often the expected authorized passage appears in the returned results, how many cited answers are supported and how often the employee correctly declines an unanswerable question. Separate exact terms, paraphrases and languages. Track delay and cost. Reject any cross-business or withdrawn result.

## What to learn from other products

The attachment suggested features to investigate. The links below describe published capabilities. They do not establish pricing, availability on a particular account, relative quality, legal compliance or an attendance improvement.

Use the [third-party guide](THIRD_PARTY_APPS.md#provider-choices-by-phase) for initial choices. Compare Sarvam and Bolna with the same language cases. Record the provider, masked account, tier, revision, route and actual billed units for each measurement. Check [monitoring permissions and limits](THIRD_PARTY_APPS.md#phase-12) before forwarding errors. Repeat affected tests after a provider change. Keep CloudWatch and Sentry free of caller data, email codes, scripts and credentials. Compare the same language and task mix at peak load. Count repeat contacts, failed transfers and booking errors alongside cost per verified outcome. Reject shorter calls that leave tasks incomplete.

Compare V1 results by employee, published revision and mode. Track incoming answers, time to the first eligible Instant attempt and Bulk exclusions separately. Check that simultaneous work by different employees respects the shared call limits and preserves inbound coverage.

| Evidence from provider documentation | Decision for this service | Proof to collect |
|---|---|---|
| [Sarvam call transfers](https://docs.sarvam.ai/voice-agents/build/tools/call-transfer) describes phone and SIP handoffs. Its browser tester cannot exercise a real transfer. | Support a managed route and one staffed queue. Keep the browser rehearsal and telephone checks separate. | Test a real staff bridge, rejection, timeout, voicemail and after-hours fallback on the selected route. Count a bridge only when a person connects. |
| [Retell simulation runs](https://docs.retellai.com/test/run-tests) associate repeated tests and graded results with an agent version. | Use the version comparison idea only. D13 requires actual provider results by language and revision. D10 lets a reviewer flag a wrong answer. | Repeat noisy dates, switching, an interrupted stop, wrong person and unavailable slot. Replay failed cases before releasing any changed revision. |
| [Bolna and AiSensy](https://www.bolna.ai/integrations/aisensy) illustrate WhatsApp follow-up. [Meta’s platform overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview) is the starting point for provider evaluation. | Only one requested appointment confirmation in V1, off by default. No SMS fallback, reminders or promotional content. | Test a declined offer and failed delivery. Neither changes the booking. Measure delivery separately from attendance. |
| [Vapi integrations](https://docs.vapi.ai/tools/integrations) include calendars, Sheets, automation and custom tools. | Keep the calendar authoritative. Capture stable identifiers and domain events now. Add one CRM when customers show where duplicate work occurs. | A CRM outage cannot cause an extra call, remove a suppression or delay a confirmed booking. |
| [Bolna plugins](https://www.bolna.ai/docs/plugins) and [Vapi MCP tools](https://docs.vapi.ai/tools/mcp) illustrate two directions of integration. | Start with limited staff queries in a future release. Keep external tools outside the live call path. | Demonstrate denial of cross-business access and disallowed actions before a pilot. |

## Customer service from setup through recovery

| Moment | Expected experience | Accountable role and evidence |
|---|---|---|
| First setup | Walk the owner through approved content, pronunciation, schedule, calendar, transfer destination, price, limits and two staff tests. Explain what is disabled. | Onboarding lead signs a per-business checklist in D12–D14. Measure time from completed inputs to first successful staff test per language. |
| During a call | Disclose the AI, follow the caller’s language, pause on interruption and clarify uncertain times. After two failed clarifications offer a person. A stop takes effect immediately. | Voice lead reviews the selected version and redacted outcome in D10. |
| After a call | Show one next action, owner and IST deadline. Confirmation requires a saved receipt. An unresolved booking remains on hold. | Sales lead checks D07 and E02 for unknown results, failed transfers and missed promises. |
| Billing or usage question | Show included and consumed minutes, call spend, next renewal, invoice reference and pending payment separately. Never ask for payment credentials in support. | Finance owner reconciles B01/B04 and P08. Uncertain attempts stay pending until resolved. |
| Complaint or poor answer | Stop the pitch. Let the business report an issue from a masked call or invoice reference. Assign an owner, due time, next update and resolution reason. | Support lead uses the existing review queue and an agreed support channel. No new helpdesk product is required. Restrict platform support to redacted evidence. |
| Offboarding | Show the cutoff, open work and invoice access. Stop scheduled actions at cutoff, disconnect revoked integrations, follow retention rules and preserve the minimum suppression evidence. | Operations records the final reconciliation, revocation and deletion evidence. |

## Pilot scorecard

Use the [phase plan](../../PROGRESS.md#phases) to collect evidence as each capability appears. Keep one result per feature ID. Verify sign-in, permissions and privacy separately. Compare each Phase 8 text revision on the same scenarios for every release language. Score intent, facts, denied actions and fallback in text. Check pronunciation in Phase 9. Measure audible delay and transfer success on a phone in Phase 10. Review the first 20 live inbound calls in each enabled language in Phase 10 before enabling callbacks. Track unanswered work, original assignments, staff time and actual supplier costs from the beginning. In phase 12 check F14.4 comparisons over equal observation periods and F14.5 quality and cost by language and workflow. Measure retrieval and action accuracy before adding voice. Repeat the same cases in Phase 9 for speech and Phase 10 for telephony. Measure local password login separately from production OTP delivery, privileged verification and recovery. A fast local login gives no evidence about email delivery or access removal across tabs.

These are **internal acceptance targets**. Publish results with time window, language, workflow, sample size and exclusions. A small sample is directional. Mark empty samples “No data”. A critical failure overrides all averages.

| Measure | Calculation and target | Action if missed |
|---|---|---|
| Customer protection | Zero unauthorized dials, missed stops, identity disclosures, duplicate commitments or invented prices. All T01–T12 pass. | Halt the affected flow immediately. If suppression integrity is uncertain, halt all outbound work. |
| Correct next action | Native reviewer confirms intent, language, time and saved action. Candidate 48/50 per language and ≥93% per workflow pending BD15. Report raw counts and critical failures. | Fix the failed cases and rerun the affected language and workflow. |
| Perceived response time | End of caller speech to first audible reply on the phone. Median ≤1.5 s and p95 ≤3 s. Include failures separately. | Check carrier, speech and tool timings. Avoid making the caller wait on optional data sync. |
| Callback punctuality | At least 95% of eligible due callbacks start from the agreed time through five minutes later. Keep missed eligible calls in the denominator. | Five-minute alert and ten-minute missed boundary are illustrative pending BD06. Count first attempts for punctuality, retries separately. |
| Human handoff | At least 90% of staffed attempts connect to a person. Include rejects, voicemail and timeouts in attempts. | Inspect staffing and route health. Offer a permitted callback if still connected. |
| FAQ resolution | At least 80% of eligible FAQ calls answered correctly without a transfer or same-issue repeat in 24 hours. | Review unclear or outdated answers. Do not discourage requests for a person. |
| Business outcome | Proposed BD13 measure uses distinct enrolled enquiries with verified attendance per 100 eligible assigned enquiries over 14 days, including unanswered assignments. Compare AI and staff by the same source and language. Divide measured costs by that numerator only when nonzero. | Investigate no-shows and failed handoffs. Exclude staff and QA traffic from customer reports. |

Use [Project status](../06-planning/PROJECT_STATUS.md) for sample sizes and required tests. Compare shortlisted providers on identical test cases, including accents, code switching, background noise and interruptions. A provider evaluation record must include route, plan, version, test IDs, language scores, transfer results, billable units, support escalation path, data handling and unresolved issues. Choose only among candidates that pass critical protections.

## Support and incident handling

[System health and incidents](../../FEATURE_LIST.md#f18--platform-administration-and-finance) have separate checks. F18.31 reports the latest observation and its age. F18.32 tracks impact, ownership and verified resolution. Repeat the [recovery procedure](RUNBOOK_RECOVERY.md) for affected phone routes in Phase 10. F18.15 governs alert delivery in Phase 12.

Verify the assigned number on an approved staff line. For an unanswered inbound call or message, check that exactly one staff follow-up appears without permission to dial. Respect quiet hours for optional summaries. Keep urgent safety and service alerts available and assign failed deliveries to an owner.

Proposed response goals start at detection during agreed coverage. Confirm staffing, hours and escalation contacts before publishing commitments. Safety controls must work even outside support hours.

| Severity | Example | First action and update goal |
|---|---|---|
| Critical | Privacy disclosure, stop failure, duplicate charge or widespread inbound failure | Contain immediately. Page engineering and operations. Aim for acknowledgement within 15 minutes and updates every 30 minutes during coverage. Preserve safe fallback. |
| High | One business cannot book, reconcile a payment or complete transfers | Assign within one staffed hour. Provide a safe workaround and next update within four staffed hours. |
| Routine | Mapping correction, report question or copy defect | Assign to support within one business day and give a follow-up date. |

Record business, masked reference, severity, affected capability, start time, assigned owner, containment, next update, recovery evidence and close time. Never copy credentials, raw audio or full call history into tickets. For a critical incident, test the failed path in staging, reconcile missing outcomes, verify suppression and obtain operator sign-off before resuming. Add the case to regression tests.

**Dispatch recovery.** A running worker can be healthy for replay while dialing remains blocked. Check the gate reason, last healthy observation, unresolved capture IDs and dead letters. Preserve inbound help. Never clear queues or toggle live calling to bypass [automated recovery](../04-engineering/SYSTEM_DESIGN.md#45-dispatch-recovery-gate). Record the recovery generation and oldest affected promise before resuming. Alert owners about missed callbacks.

**Operating cadence.** Review blocked dispatches, overdue promises, unknown bookings, reconciliation queues and spend daily. Review the first 20 live inbound calls per language. Weekly, sample actual outcomes, compare the scorecard and review unresolved complaints. Monthly, rehearse restore and provider failover, compare invoices and re-evaluate the most costly manual work. Track acknowledgement and resolution separately.

## Pilot measurement and operating review · H01, H07–08, M04–05

**Acquire and qualify a pilot.** Recruit one willing centre with measurable inbound demand, a staffed queue and attendance records. Ask for a redacted recent baseline by source, language, volume, missed enquiries, staff hours, time to first response, booked demos, attendance, verified purchases and acquisition channel. Record the owner's minimum useful improvement, acceptable cost per enrolled enquiry with verified attendance, support expectation and willingness to pay before enrollment. Compare with an actual staff process. No sample business data counts as validation. Compare [Flex and Growth](../06-planning/COSTS.md#flex-and-growth) on the same call records and seat needs. Include idle months, remaining prepaid credit, actual billed duration and cost per attended booking. Include short calls, repeated enquiries and time spent after handoff in the review.

**Enrollment.** Keep inbound service and the controlled requested-follow-up comparison separate. For each source and language, predefine eligibility, observation dates and exclusions before allocating treatment. Prefer random assignment within those groups if the owner approves. Otherwise record allocation method and likely bias. Deduplicate by enquiry and cohort before assignment. Proposed repeat rule for BD13 means a new enquiry from the same contact and offer during an existing window remains a separate sales record but is excluded from repeat enrollment. Record the exclusion. Never merge its outcomes into the original arm without approved attribution. Shared phones alone cannot identify duplicate people. Ambiguous identity goes to review before enrollment.

**Attribution.** Freeze original arm, source, language, assignment time, eligibility evidence and cohort rule version. Track handoffs, crossovers, failed attempts and later stops without removing assigned enquiries. Record the same structured outcomes for the human arm. Observe each assigned enquiry for the proposed 14 days from assignment, then close its window. Count each enrolled enquiry with at least one verified attendance in its window once. Show total appointments separately. Exclude immature cohorts from final comparisons and show remaining follow-up time. Report 100 × distinct enrolled enquiries with attendance / eligible assigned enquiries, with raw counts and absolute difference between comparable arms. Zero assigned means unavailable. Correct data using audited adjustments. Show verified purchases only with external evidence, otherwise unavailable.

**Check the arithmetic.** In a fictional group of 100 mature assignments, 60 answered, 15 booked, 12 attended appointments across 10 distinct enrolled enquiries and 3 verified purchases, attendance is 10 per 100 assigned. At ₹1,500 comparable operating spend the cost per enrolled enquiry with verified attendance is ₹150. Repeat attendance by the same enquiry adds no second count. Transfers stay with the assigned arm. If attendance is zero show spend and no ratio. Include comparable human effort, failed interactions and transfer costs in both arms. Keep sales revenue separate from SaaS subscriptions.

**Reporting safeguards.** Before enrollment, agree on sample size, assignment method and how to report uncertainty for each arm with the pilot reviewer. Show raw numerator and denominator, cohort maturity, missing verification and any corrected outcome with original evidence and adjustment date. Recompute affected counts once. Report a descriptive comparison only when the sample or design cannot support a stronger conclusion. BD13 and BD15 remain open.

**QA.** Two native reviewers independently label ambiguous cases using approved evidence. A disputed result goes to a designated lead reviewer with reason, both labels and original revision preserved. Append disposition and confirmed correction, retest changed behavior and keep the original failure in its original sample. QA cannot change policy. Publish counts by vendor, language, workflow and safety intent. Even 48/50 with two follow-up errors gives only 13/15 for that workflow. Investigate concentrated errors before expansion. Any critical error pauses the affected capability. Record repeat FAQ contacts only when supported by a safe link to the same issue, and disclose the proportion that cannot be matched.

**Expansion.** Review the first 20 live inbound calls per language after release. Compare mature results with the threshold to be agreed under project D15. Report uncertainty, source mix and staffing differences. An observational pilot cannot establish causal lift. Refer account checks to the [provider matrix](THIRD_PARTY_APPS.md) and incidents to the [runbook](RUNBOOK_RECOVERY.md).

## Managed phone continuity

Track setup delays by verification, allocation and activation. Report renewals due and missed, age of supplier observations, minutes of affected service, promises blocked by provider funding and staff resolution time. Separate supplier interruptions from customer allowance exhaustion. Report impacted businesses and urgent tasks without exposing shared balances. Agree thresholds and backup coverage under BD19 before activation.
