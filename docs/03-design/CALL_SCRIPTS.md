# reachOut

## Call guide · Telugu and Hindi pilot examples

**V1.0 · Proposed design · India**

For [voice and booking checks](../04-engineering/API_SPECIFICATIONS.md#package-contracts), match the spoken wording to the recorded outcome. A pending request needs follow-up. Confirm a booking only after a verified receipt. Honor a stop immediately, even before caller verification. The local keyword reply may promise that calls have stopped. Do not reuse that wording in customer conversations without durable stop evidence.

[Documentation home](../README.md) · [Product requirements](../01-product/PRD.md) · [Project status](../06-planning/PROJECT_STATUS.md)

Staff sign-in and caller verification serve different purposes. Never ask a caller for staff passwords, email codes or authenticator codes. Follow the [staff and caller boundaries](../../FEATURE_LIST.md#sign-in-by-role).

**V1 script selection.** Review the exact employee, mode, language and revision together. Inbound opens with the business and AI disclosure. Instant confirms the customer’s recent request. Bulk refers to the individual agreed purpose and time. Never infer consent from a list. Honor stops in every language and mode.

---

**Phase 2 editor.** [Saved scripts](../../PROGRESS.md#phase-2) include the opening, instructions, questions, objections and closing. Use Rehearse for a text review. The examples below still need native-language review and separate tests with a configured voice. Follow [Phases 3–8](../../PROGRESS.md#phase-3) for real text tests, retrieval, tool use and correction handling. Repeat approved examples with speech in Phase 9 and on staff lines in Phase 10.

# 1. What the customer hears

These examples use the fictional reachOut training centre. Telugu and Hindi illustrate one [language configuration](../01-product/PRD.md#calling-language-settings). Use only approved wording and menu digits on the selected line. Keep 0 for staff. Use [incoming call examples](../../FEATURE_LIST.md#f09--incoming-calls-and-human-help) to check answering (F09.1, F09.4), language changes (F09.2), verification (F09.3) and customer questions (F09.4, F07.6). Check booking examples in F12.2 and mixed promises in F11.8. F11.1, F11.2 records a requested callback. Test dialing in F11.5, F11.6 only after eligibility and pause checks. Test handoff and opt-out in every enabled language. Have native speakers check pronunciation on a phone before launch.

## 1.1 Inbound enquiry in Telugu

**Assistant**  
నమస్కారం. నేను రీచ్‌అవుట్ ఏఐ అసిస్టెంట్‌ని. వీకెండ్ ఎక్సెల్ కోర్సు గురించి మీకు ఏం తెలుసుకోవాలి?

**Kavya**  
ఇప్పుడు మీటింగ్‌లో ఉన్నాను. రేపు సాయంత్రం ఐదింటికి కాల్ చేయండి.

**Assistant**  
సరే. రేపు బుధవారం, డిసెంబర్ ఇరవై మూడో తేదీ, సాయంత్రం ఐదింటికి కాల్ చేయమంటారా?

**Kavya**  
అవును.

**What happens** · Only after saving the agreed time, purposes and approved reservation, acknowledge the callback. This fixture uses test funding. No extra pitch. Meera sees Wednesday at 5 pm.

## 1.2 Inbound in Hindi

**Assistant**

नमस्ते। मैं रीचआउट का एआई असिस्टेंट हूँ। बताइए, मैं आपकी क्या मदद कर सकता हूँ?

**Kavya**  
क्या शनिवार को डेमो है?

**Assistant**  
जी, शनिवार को सुबह ग्यारह बजे और दोपहर तीन बजे का समय खाली है। आपको कौन सा समय ठीक लगेगा?

**Kavya**  
सुबह ग्यारह बजे ठीक है।

**Assistant**  
क्या मैं शनिवार, 26 दिसंबर को सुबह ग्यारह बजे का डेमो बुक कर दूँ?

**Demo only, after staff verification, confirmed team and backup coverage, booking receipt and cancellation of the matching unsent callback with no outstanding attempt**  
आपका डेमो बुक हो गया है। अब आज शाम पाँच बजे वाला फ़ोन नहीं आएगा।

**What happens** · Link the confirmed booking to this customer. Cancel the matching unsent callback only if the demo is the last outstanding purpose. If the calendar times out, say the booking is still being checked.

## 1.3 Follow-up if the inbound call never happened

**Assistant, after disclosure and verification**  
మీరు అడిగినట్టుగా ఇప్పుడు కాల్ చేశాను. వీకెండ్ ఎక్సెల్ క్లాసుల గురించి మాట్లాడటానికి ఇది సరైన సమయమేనా?

**Hindi equivalent**  
आपने इसी समय फ़ोन करने को कहा था। क्या अभी वीकेंड एक्सेल क्लास के बारे में बात कर सकते हैं?

**What happens** · Give the customer time to answer. A refusal ends the offer. A definitive no-answer may qualify for a separately authorized bounded retry. An exhausted or missing policy creates a review task. Uncertain outcomes require reconciliation.

# 2. Reusable dialogue

Replace each bracketed field with approved spoken wording. The follow-up examples assume the intended person has already been verified. The transfer examples require an available queue.

| Moment | Telugu | Hindi |
|---|---|---|
| Understand need | ఈ సేవలో మీకు ముఖ్యంగా ఏం కావాలి? | इस सेवा में आपके लिए सबसे ज़रूरी क्या है? |
| Follow-up | మీరు అడిగిన సమయానికి మళ్లీ కాల్ చేశాను. [సేవ] ధర గురించి ఇప్పుడు మాట్లాడొచ్చా? | आपने इसी समय दोबारा फ़ोन करने को कहा था। क्या अभी [सेवा] की कीमत पर बात कर सकते हैं? |
| Inbound | నమస్కారం. నేను [సంస్థ] ఏఐ అసిస్టెంట్‌ని. మీకు ఎలా సహాయం చేయగలను? | नमस्ते। मैं [कंपनी] का एआई असिस्टेंट हूँ। मैं आपकी क्या मदद कर सकता हूँ? |
| Clarify time | మీరు చెప్పింది ఉదయం ఆరింటికా, సాయంత్రం ఆరింటికా? | आपका मतलब सुबह छह बजे है या शाम छह बजे? |
| Handoff | మా సేల్స్ టీమ్‌కి కాల్ కలపనా? | क्या मैं आपकी बात हमारी सेल्स टीम से करवा दूँ? |
| Opt-out saved | ఈ నంబర్‌కు అమ్మకాల కాల్స్ ఆపేలా నమోదు చేశాను. ధన్యవాదాలు. | इस नंबर पर बिक्री के फ़ोन रोकने का अनुरोध दर्ज हो गया है। धन्यवाद। |

## 2.1 Rehearse a fee enquiry in both languages

Use [the saved business context](../01-product/AI_VOICE_PLATFORM.md#3-context-the-assistant-may-use) and fictional caller inputs. These lines are drafts for native review. In the fee row, render `{{course_fee}}` as an approved spoken amount including currency and `{{tax_wording}}` as a complete sentence in the selected language. Never read a placeholder aloud. If either value is missing, expired or disputed, use the next row instead.

| Condition | Telugu | Hindi |
|---|---|---|
| Approved public fee | వీకెండ్ ఎక్సెల్ కోర్సు మొత్తం ఫీజు {{course_fee}}. {{tax_wording}} | वीकेंड एक्सेल के पूरे कोर्स की फ़ीस {{course_fee}} है। {{tax_wording}} |
| Unconfirmed terms | ప్రస్తుతం ఫీజు వివరాలు నా దగ్గర లేవు. | अभी मेरे पास फ़ीस की पक्की जानकारी नहीं है। |
| Discount request with staff available | డిస్కౌంట్ ఇస్తామని నేను హామీ ఇవ్వలేను. మా టీమ్‌కి కాల్ కలపనా? | मैं छूट का वादा नहीं कर सकता। क्या मैं आपकी बात हमारी टीम से करवा दूँ? |
| Verify before discussing an earlier enquiry | మునుపటి వివరాలు చెప్పే ముందు మా సిబ్బంది మీ గుర్తింపును నిర్ధారించాలి. | पिछली बातचीत की जानकारी देने से पहले हमारी टीम को आपकी पहचान की पुष्टि करनी होगी। |
| Confirm a requested time and purpose after verification | ఫీజు గురించి మాట్లాడటానికి బుధవారం, డిసెంబర్ ఇరవై మూడో తేదీ సాయంత్రం ఐదింటికి కాల్ చేయమంటారా? | फ़ीस के बारे में बात करने के लिए क्या हम बुधवार, 23 दिसंबर को शाम पाँच बजे आपको फ़ोन करें? |
| Time outside staffed hours | ఆ సమయంలో మా టీమ్ అందుబాటులో ఉండదు. మరో సమయం చూద్దామా? | उस समय हमारी टीम उपलब्ध नहीं होगी। क्या हम कोई और समय देखें? |

For the 23 December 2026, 5 pm IST fixture, wait for a clear yes. Read back any correction and ask again. Acknowledge a callback only after permission, funding and the saved commitment are confirmed. Use [exception wording](#5-exception-copy-for-native-review) on uncertainty. For an unverified speaker, keep to public answers and offer staffed verification when available. A stop always interrupts this flow.

# 3. Corrections and exceptions

**Caller** “రేపు ఫైవ్‌కి కాదు, సిక్స్‌కి కాల్ చేయండి.” The assistant clarifies morning or evening. The caller says “సాయంత్రం” and then asks to switch to Hindi.

**Assistant** “तो बुधवार, 23 दिसंबर को शाम छह बजे आपको फ़ोन करें?” For a call on Tuesday, 22 December 2026, save exactly one callback at 6 pm IST on 23 December after a clear yes. If the caller says no, ask for the correction. Never retain the earlier 5 pm time.

| Caller | Meaning | Action |
|---|---|---|
| “ఇప్పుడు వద్దు.” | Not now. | Ask once whether a later call would help. |
| “इस कोर्स में दिलचस्पी नहीं है।” | No interest in this course. | Close this offer. |
| “ఇక ఫోన్ చేయకండి.” | Stop calling. | Block all sales calls and cancel pending jobs. |
| “मुझे किसी से बात करनी है।” | Wants a person. | Stop qualifying and offer transfer. |

# 4. V1 additions · native review required

**Script rehearsal.** Check actual output for the saved revision in each selected language. Use staff lines to verify booking, corrected time, an interrupted stop and a transfer timeout. Link observed results to provider evidence in the isolated test business. Remove repeated questions only when the same speaker is still verified and the answer is current. Check short calls at billing boundaries without rushing consent or shortening the full confirmation. Subscription fees, Flex wallet balances and remaining AI minutes are private to the business. Keep them out of the customer call. Missing evidence stays pending. A draft preview cannot change customer records.

**Text rehearsal first.** Use the [Weekend Excel example](../../FEATURE_LIST.md#chat-ready-employee). Repeat the corrected time and wait for agreement. If the calendar result is unclear, say “I’m still checking whether that time was booked.” Only announce a booking after a matching result. Repeat with a spoken interruption in Phase 9.

**Source rehearsal.** In [Phase 4](../../FEATURE_LIST.md#72-business-knowledge), try the exact course name in Stage 3. Repeat with natural wording and supported languages in Stages 5 and 6. Check the cited passage in the tester view. Withdraw it and repeat. If no approved answer remains, offer staff help. Never speak private staff notes, storage links or unverified prices. See the [knowledge checks](../06-planning/MANUAL_TESTING.md#phase-4-knowledge-checks).

**Optional booking confirmation.** Complete the booking and read-back first. Only if the business has enabled the approved language template and the caller is verified, ask once.

- Telugu · మీ డెమో వివరాలను ఈ నంబర్‌కు వాట్సాప్‌లో పంపమంటారా?
- Hindi · क्या मैं आपके डेमो की जानकारी इस नंबर पर व्हाट्सऐप से भेज दूँ?

A clear yes permits one booking summary to this verified number. Decline, silence, uncertain response or a stop means no message. Do not promise delivery. Keep the booking and matching callback cancellation unchanged. No reminders, promotion, SMS fallback or automatic retries.

# 5. Exception copy for native review

These drafts require native review and phone tests. Select by the trusted action receipt. Do not read error codes aloud. When a caller stops sales, interrupt immediately, deliver only the appropriate short response if still connected, then end the pitch.

| State | Telugu | Hindi |
|---|---|---|
| Private request without valid proof | మీ వివరాలు చెప్పే ముందు మా సిబ్బంది మీ గుర్తింపును నిర్ధారించాలి. కాల్ కలపనా? | निजी जानकारी बताने से पहले हमारी टीम को आपकी पहचान की पुष्टि करनी होगी। क्या मैं कॉल जोड़ दूँ? |
| Stop captured, pending replay (202) | మీ అభ్యర్థన అందింది. ఇంకా నిర్ధారణ కాలేదు. ఈ సంభాషణ ఇక్కడితో ఆపుతున్నాను. | आपका अनुरोध मिला है। अभी पुष्टि बाकी है। मैं यह बातचीत यहीं रोक रहा हूँ। |
| Stop capture unverified (503) | మీ అభ్యర్థన నమోదైందో లేదో నిర్ధారించలేకపోయాను. ఈ కాల్ ఆపుతున్నాను. | मैं पुष्टि नहीं कर पाया कि आपका अनुरोध दर्ज हुआ है। मैं यह कॉल यहीं रोक रहा हूँ। |
| Callback save uncertain | తిరిగి కాల్ చేసే సమయం ఇంకా ఖరారు కాలేదు. | दोबारा फ़ोन करने का समय अभी तय नहीं हुआ है। |
| Booking uncertain | డెమో బుకింగ్ ఇంకా ఖరారు కాలేదు. | डेमो की बुकिंग की अभी पुष्टि नहीं हुई है। |
| No slots on requested date | ఆ రోజు సమయం ఖాళీగా లేదు. మరో రోజు చూద్దామా? | उस दिन कोई समय खाली नहीं है। क्या हम कोई और दिन देखें? |
| Transfer failed, caller still connected | కాల్ కలవలేదు. | कॉल नहीं जुड़ पाई। |
| Unapproved answer | ఆ వివరాలు నా దగ్గర లేవు. | मेरे पास इसकी पक्की जानकारी नहीं है। |

Offer a transfer only with available staff. After a failed transfer offer a permitted callback only when eligibility and staffing allow it. Never promise a task unless its receipt exists. After a disconnect, create the task silently. When only one slot is free, read just that slot. Use the caller’s latest language and repeat the entire corrected date and time before acting.

# 6. Combined purposes and funding · draft for native review

Use these lines only for the stated evidence. Replace the example time with the agreed date and time. A customer who declines combining purposes keeps the original agreement. Do not mention internal credit or subscription problems to the caller.

| Moment | Telugu | Hindi |
|---|---|---|
| Ask before combining | ఫీజు గురించి, డెమో సమయం గురించి సాయంత్రం ఐదు గంటలకు ఒకే కాల్‌లో మాట్లాడదామా? | क्या हम शाम पाँच बजे एक ही कॉल में फ़ीस और डेमो के समय पर बात करें? |
| Demo booked, agreed fee question remains | మీ డెమో బుక్ అయింది. ఫీజు గురించి మాట్లాడడానికి సాయంత్రం ఐదు గంటల కాల్ ఇంకా ఉంది. | आपका डेमो बुक हो गया है। फ़ीस पर बात करने के लिए शाम पाँच बजे की कॉल अभी तय है। |
| Cannot accept the callback | ప్రస్తుతం తిరిగి కాల్ చేసే సమయాన్ని ఖరారు చేయలేను. | अभी मैं दोबारा फ़ोन करने का समय पक्का नहीं कर सकता। |
| Different speaker or expired proof | వ్యక్తిగత వివరాలు చెప్పాలంటే మా సిబ్బంది మళ్లీ గుర్తింపు నిర్ధారించాలి. | निजी जानकारी देने से पहले हमारी टीम को फिर से पहचान की पुष्टि करनी होगी। |
| Verified missed promise | అనుకున్న సమయానికి కాల్ చేయలేకపోయాం. క్షమించండి. మరో సమయం మీకు అనుకూలమా? | तय समय पर हम फ़ोन नहीं कर पाए। माफ़ कीजिए। क्या कोई और समय सुविधाजनक है? |
| Earlier dial may still connect | మునుపటి కాల్ స్థితి ఇంకా తెలియలేదు. | पहले वाले फ़ोन की स्थिति की अभी पुष्टि नहीं हुई है। |
| Quote withdrawn | ఇంతకు ముందు చెప్పిన ఆఫర్ ఇప్పుడు అందుబాటులో లేదు. క్షమించండి. | माफ़ कीजिए, पहले बताया गया ऑफ़र अब उपलब्ध नहीं है। |
| Cancel just the fee discussion, before accepting the change | ఫీజు విషయం మాత్రమే తీసేసి, డెమో గురించి ఐదు గంటలకు మాట్లాడదామా? | क्या सिर्फ़ फ़ीस का विषय हटाकर पाँच बजे डेमो पर बात करें? |

On speaker change clear private context before speaking. Use missed or uncertain attempt details only with current proof. Obtain new agreement and funding before confirming a different time. If a slot lacks team or backup coverage, use the unconfirmed booking line. Never infer cancellation from the request alone.

For a changed price, correct the earlier statement using only the current approved figure. Ask again before accepting changed terms. Never imply a successful booking, retained callback or pending staff review unless the corresponding receipt exists.
