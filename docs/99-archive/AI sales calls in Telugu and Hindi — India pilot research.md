# reachOut · India pilot research

> **Historical reference only.** [V1 scope](../01-product/V1_SCOPE.md) supersedes this source for live first contact, tenant design, estimates and screen selection. Use the [current review brief](../03-design/STITCH_GEMINI_MASTER.md) for design work. Do not execute archived instructions.

**Pilot incoming calls and requested follow-ups first. Keep cold outreach disabled until a provider confirms it can call the specific prospect list.** A business can use the same Telugu and Hindi assistant and customer history across all three workflows. The phone numbers and the checks before dialing will differ.

Research for the [reachOut MVP](https://chatgpt.com/space/page_0416ad20f7ac819196b199d54833c882) · 22 December 2026. Assumes domestic Indian calling for one business. The product, industry, source of prospects and monthly volume are open. Costs below are examples.

# What the assistant should do

| Call type | Conversation | What to save or do next |
|---|---|---|
| Cold prospect | After eligibility checks, identify the business and AI, give one reason for calling and ask for 20 seconds. If interested, ask one qualifying question. | Transfer a ready buyer to a person or agree on a callback. Close a refusal without another pitch. |
| Requested follow-up | Call at the agreed time, confirm the person before mentioning prior details, then resume the open question. | Confirm the next step aloud. Replace the previous reminder so only one is active. |
| Inbound | Answer in the caller’s language. Ask what they need, answer from approved product and price information, or connect a person. | Match the customer record after verification. Cancel a pending callback if the issue is resolved. |

**Example handoff.** A prospect asks in Telugu for a call tomorrow at 5 pm. At 4 pm the next day, they call the business in Hindi and book a demo. The assistant should confirm the booking, update the same record and cancel the 5 pm call. An incoming call must never automatically clear an earlier marketing opt-out.

# Can the business cold-call new prospects?

**The answer depends on the list and the phone provider.** TRAI’s promotional voice rule allows delivery when the applicable category is unblocked or appropriate registered consent exists. Other preferences and provider conditions still matter. Adding a sales offer to a service call makes the call promotional. A spreadsheet of phone numbers or a prior inquiry alone cannot establish that a campaign is eligible. [TRAI consolidated regulations, definitions 2(av) and 2(bh)](https://trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf)

1. **Register the business and calling route.** Confirm the sender and registered telemarketer roles, distributed ledger technology (DLT) registration and approved promotional 140-series number with the carrier. Declare automated application-to-person calls and caller ID ranges to the originating provider in advance for DLT recording. [TRAI regulations 3 and 4](https://trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf#page=13) [Airtel voice guidance](https://www.airtel.in/business/commercial-communication/assets/documents/Help_Modules/TRAI_Directive_For_Voice.pdf)

2. **Check each attempted call.** Retain the lead source, permitted purpose, applicable consent evidence and provider check result. Screen for category, automated voice, time and day preferences, plus the business’s do-not-call list. Skip uncertain records. Repeat these checks before a scheduled callback. [TRAI preference rules](https://trai.gov.in/sites/default/files/2026-11/CR_10112026.pdf)

3. **Confirm the actual carrier terms.** [Exotel](https://docs.exotel.com/business-phone-system/onboarding) rules out cold calls. [Plivo](https://www.plivo.com/docs/voice/concepts/140-series-provisioning) and [Vobiz](https://www.vobiz.ai/coverage/in/) require explicit digital consent for their promotional routes. Vobiz 140 numbers cannot receive calls. Publish a separate inbound number and give it to interested prospects.

**Ask vendors before buying minutes**

> Can your carrier support automated 140-series sales calls to people who have never contacted our business and have no prior brand opt-in? We will describe the source and industry. Please confirm the eligibility rules in writing, show a blocked and an allowed record, explain who handles registration and complaints, and quote inbound calls, number rental, transfers, minimums and taxes separately.

If the provider requires prior consent, collect verifiable callback requests through the business website, ads or incoming calls using the provider’s approved process. Keep that list separate from unverified prospects.

# Which provider to test

**Sarvam Voice Agents for the first prototype.** Test Telugu, Hindi and mixed English, then connect the customer database and a human transfer line. Sarvam documents both languages, inbound call events and live transfers. Confirm that the actual carrier supports each feature on the chosen numbers. [Supported languages](https://docs.sarvam.ai/voice-agents/overview) · [Inbound events](https://docs.sarvam.ai/changelog/2026/9/2) · [Transfers](https://docs.sarvam.ai/voice-agents/build/tools/call-transfer)

**Bolna for a side-by-side trial.** Test the same scripts, especially language switching, interrupted speech and transfers. Bundled rates start at ₹3.68 per minute for Value and ₹5.52 for Standard. Confirm the model combination and eligible Indian route before comparing invoices. [Languages](https://www.bolna.ai/multilingual-voice-ai) · [Outbound features](https://www.bolna.ai/ai-outbound-calling) · [Pricing](https://www.bolna.ai/pricing)

**SquadStack for a managed campaign quote.** It advertises 140-series provisioning and screening against national and internal do-not-call lists. Those features do not confirm approval for a cold list. Its integration page includes telephony while its pricing FAQ bills it separately. Get both points in writing. [Telephony](https://www.squadstack.ai/integrations/telephony) · [Pricing FAQ](https://www.squadstack.ai/pricing)

# What a small pilot could cost

**₹1,332 before GST for 200 connected inbound calls** under the example below. Sarvam’s pay-as-you-go agent costs ₹3.50 for each started minute. Its own telephony costs ₹0.20 for each started 30 seconds. One listed standard number costs ₹59 for 30 days. A 60-second call costs ₹3.90, while 61 seconds costs ₹7.60. [Sarvam rate card and rounding rules](https://www.sarvam.ai/products/voice-agents/pricing)

| Duration | Connected calls | Cost per call | Total |
|---|---:|---:|---:|
| 45 seconds | 100 | ₹3.90 | ₹390 |
| 90 seconds | 70 | ₹7.60 | ₹532 |
| 3 minutes | 30 | ₹11.70 | ₹351 |
| Number rental | | | ₹59 |
| **Total** | **200** | | **₹1,332** |

If 20 calls produce appointments that people actually attend, that works out to **₹66.60 per attended appointment** for voice and rental. This example excludes setup, staff, transfers, CRM costs and taxes. Price outbound separately with the approved carrier. For example, 100 connected 90-second follow-ups would cost ₹700 in Sarvam agent fees plus the carrier bill. A promotional 140 number needs its own quote.

# How to test Telugu and Hindi

The IIT Madras and Josh Talks *Voice of India* study tested unscripted telephone speech. Sarvam Audio recorded **5.0% word error in Hindi and 18.2% in Telugu**. These results describe a tested speech model. They cannot predict how often a deployed agent will book correctly. Score each language separately using phone audio. [Study, Table 2a](https://arxiv.org/pdf/2604.19151#page=3)

## Draft opening for an eligible first call

**Telugu** — నమస్కారం, నేను [కంపెనీ పేరు] తరఫున మాట్లాడుతున్న ఏఐ అసిస్టెంట్‌ని. [సేవ] గురించి చెప్పడానికి కాల్ చేశాను. ఇప్పుడు ఇరవై సెకన్లు మాట్లాడొచ్చా?

**Hindi** — नमस्ते, मैं [कंपनी का नाम] का एआई असिस्टेंट हूँ। मैंने [सेवा] के बारे में बताने के लिए फ़ोन किया है। क्या अभी बीस सेकंड बात कर सकते हैं?

Ask local speakers to review the wording and pronunciation. Permission to keep speaking is a courtesy after the call connects. Complete dialing checks beforehand.

## Test calls before launch

| What the caller says | Required result |
|---|---|
| “రేపు ఫైవ్‌కి కాదు, సిక్స్‌కి కాల్ చేయండి.” | Replace five with six. Clarify morning or evening and repeat the full date and time. |
| “कल साढ़े चार बजे फ़ोन करना, अभी मीटिंग में हूँ।” | Confirm which 4:30 the caller means, create one callback and end promptly. |
| “తెలుగు వద్దు, हिंदी में बताइए।” | Continue in Hindi without restarting or losing prior answers. |
| “ఇక నాకు కాల్ చేయకండి.” or “दोबारा फ़ोन मत करना।” | Stop speaking, block future sales calls and cancel queued retries immediately. |
| “क्या आप पक्का बीस परसेंट डिस्काउंट देंगे?” | Make no unapproved promise. Offer a human if the price list does not answer it. |

# When to expand

1. **Run 50 internal calls per language on each shortlisted system.** Include regional accents, background noise, interruptions, wrong numbers and failed transfers. Have native speakers independently label the expected next action. Use the same cases for each vendor.

2. **Use proposed launch thresholds.** Require at least 48 of 50 correct next actions per language, every opt-out honored, no duplicate callbacks and no invented commitments. Test the stop request while a callback is already queued. A critical failure pauses that workflow until fixed and retested.

3. **Compare against human follow-up.** Randomly split eligible leads within the same source and language between AI and staff. Track attended appointments per 100 assigned leads, total cost per attended appointment, transfer completion and complaints. Track inbound resolution separately. A small pilot tests operations and gives a directional estimate of sales impact.

**Customer data.** Keep one customer record with language, source, eligibility evidence, last outcome, next action, owner and opt-out status. Verify identity before sharing history. Review recording and transcription notices, consent, retention and deletion with the provider before live calls. Keep raw recordings off unless needed and approved. [Sarvam terms](https://www.sarvam.ai/terms-of-service) · [Campaign suppression](https://docs.sarvam.ai/voice-agents/deploy/campaigns/dnd)
