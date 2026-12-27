import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import type {
  CreateLead,
  LeadDraft,
  LeadPreview,
  Workspace,
} from "@reachout/contracts";
import { api, RequestError } from "../../shared/api/client";
import {
  normalizeIndianPhone,
  validateLeadDraftInput,
} from "../../shared/lib/validation";
import { Loading } from "../../shared/ui/BrandMark";
import { Button, ButtonLink } from "../../shared/ui/Button";
import { DescriptionList } from "../../shared/ui/Display";
import { Field } from "../../shared/ui/Field";
import { Notice, Panel, Stack } from "../../shared/ui/Layout";

const BLANK_FIELDS = { name: "", phone: "", language: "", objective: "" };
type FieldKey = keyof typeof BLANK_FIELDS;
type Attempt = { key: string; payload: CreateLead };
type Step =
  "edit" | "checking" | "review" | "saving" | "unknown" | "conflict" | "denied";

export function AddLead({
  data,
  token,
  close,
}: {
  data: Workspace;
  token: string;
  close: () => void;
}) {
  const [fields, setFields] = useState(BLANK_FIELDS);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldKey, string>>
  >({});
  const [masked, setMasked] = useState(false);
  const [step, setStep] = useState<Step>("edit");
  const [preview, setPreview] = useState<LeadPreview>();
  const [choice, setChoice] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [validatedDraft, setValidatedDraft] = useState<LeadDraft | null>(null);

  const attemptRef = useRef<Attempt | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const requestTicketRef = useRef(0);

  const client = useQueryClient();
  const navigate = useNavigate();
  const company = data.company!;
  const queryKey = ["workspace", token];
  const pending = step === "saving" || step === "checking";

  const match = preview?.matches.find((m) => m.id === choice);
  const duplicate = preview?.matches.find((m) => m.sameName);
  const selected = match ?? (choice === "distinct" ? duplicate : undefined);

  function focusField(field: FieldKey) {
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLElement>(`#lead-${field}`)?.focus(),
    );
  }

  useLayoutEffect(() => {
    if (step === "edit")
      formRef.current?.querySelector<HTMLInputElement>("#lead-name")?.focus();
    else if (!pending) headingRef.current?.focus();
  }, [step, pending]);

  useEffect(
    () => () => {
      requestTicketRef.current++;
    },
    [],
  );

  function cancel() {
    requestTicketRef.current++;
    attemptRef.current = null;
    close();
  }

  function clearDraft() {
    setFields(BLANK_FIELDS);
    setPreview(undefined);
    setChoice("");
    setFieldErrors({});
    setValidatedDraft(null);
    attemptRef.current = null;
  }

  function denied() {
    clearDraft();
    setStep("denied");
    setAlertMessage("You no longer have access to add leads.");
    void client.invalidateQueries({ queryKey });
  }

  function updateField(field: FieldKey, value: string) {
    setFields((previous) => ({ ...previous, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setAlertMessage("");
  }

  async function check(conflict = false) {
    const validated = validateLeadDraftInput(fields);
    if (!validated.success) {
      const errorKeys = Object.keys(validated.fieldErrors) as FieldKey[];
      if (errorKeys[0] === "phone") setMasked(false);
      setFieldErrors(validated.fieldErrors);
      if (errorKeys[0]) focusField(errorKeys[0]);
      setAlertMessage("Check the highlighted fields.");
      return;
    }

    const ticket = ++requestTicketRef.current;
    setAlertMessage("");
    setPreview(undefined);
    setChoice("");
    setValidatedDraft(validated.data);
    setMasked(true);
    setStep("checking");

    try {
      const result = await api.preview(validated.data);
      if (ticket !== requestTicketRef.current) return;
      setPreview(result);
      setStep("review");
      if (conflict) {
        setAlertMessage(
          "The records for this number changed. Review matches again.",
        );
      }
    } catch (err) {
      if (ticket !== requestTicketRef.current) return;
      if (err instanceof RequestError && err.status === 403) return denied();
      if (
        err instanceof RequestError &&
        err.status === 422 &&
        err.fieldErrors
      ) {
        setFieldErrors(err.fieldErrors as Partial<Record<FieldKey, string>>);
      }
      setStep("edit");
      setAlertMessage(
        err instanceof RequestError
          ? err.message
          : "We couldn’t check this number. Try again.",
      );
    }
  }

  async function save() {
    if (step === "review" && preview) {
      if (preview.matches.length && !choice) {
        setAlertMessage("Choose a person or cancel to check their details.");
        formRef.current
          ?.querySelector<HTMLInputElement>("input[type=radio]")
          ?.focus();
        return;
      }
      if (selected || attemptRef.current) return;
      const draft =
        validatedDraft ??
        (() => {
          const res = validateLeadDraftInput(fields);
          return res.success ? res.data : null;
        })();
      if (!draft) {
        setStep("edit");
        setAlertMessage("Check the highlighted fields.");
        return;
      }
      attemptRef.current = {
        key: crypto.randomUUID(),
        payload: {
          ...draft,
          version: preview.version,
          decision: preview.matches.length ? "distinct" : "new",
          reviewedIds: preview.matches.map((m) => m.id),
        },
      };
    }

    const command = attemptRef.current;
    if (!command) return;

    const ticket = ++requestTicketRef.current;
    setAlertMessage("");
    setStep("saving");

    try {
      const result = await api.createLead(command.payload, command.key);
      if (ticket !== requestTicketRef.current) return;
      await client.invalidateQueries({ queryKey });
      if (ticket !== requestTicketRef.current) return;
      clearDraft();
      const fresh = await api.directory(result.contactId).catch((err) => {
        if (err instanceof RequestError && err.status === 404) return undefined;
        throw err;
      });
      if (ticket !== requestTicketRef.current) return;
      if (!fresh?.contacts.some((p) => p.id === result.contactId)) {
        setStep("conflict");
        setAlertMessage(
          "This save was recorded earlier. Check the current Leads list before adding again.",
        );
        return;
      }
      navigate(`/app/leads/${encodeURIComponent(result.contactId)}`, {
        state: { saved: result.contactId },
      });
    } catch (err) {
      if (ticket !== requestTicketRef.current) return;
      if (err instanceof RequestError && err.status === 403) return denied();
      if (err instanceof RequestError && [409, 422].includes(err.status)) {
        attemptRef.current = null;
        if (err.status === 409 && !err.message.includes("request key")) {
          void client.invalidateQueries({ queryKey });
          return check(true);
        }
        if (err.status === 422 && err.fieldErrors) {
          setFieldErrors(err.fieldErrors as Partial<Record<FieldKey, string>>);
          setStep("edit");
          setAlertMessage(err.message);
          return;
        }
        clearDraft();
        setStep("conflict");
        setAlertMessage(
          err.status === 409
            ? "This request was used for different details. Check Leads before adding again."
            : "These details could not be saved. Check Leads before adding again.",
        );
        return;
      }
      setStep("unknown");
      setAlertMessage(
        "We couldn’t confirm whether this lead was saved. If you leave, check Leads before starting again.",
      );
    }
  }

  if (!company.offer) {
    return (
      <Panel>
        <Stack gap="sm">
          <p role="alert">No current offer is available.</p>
          <div>
            <Button onClick={cancel}>Cancel</Button>
          </div>
        </Stack>
      </Panel>
    );
  }

  const decision = step === "review";
  const normalizedPhoneValue = normalizeIndianPhone(fields.phone);

  return (
    <Panel>
      <form
        className="ui-stack"
        ref={formRef}
        noValidate
        autoComplete="off"
        onKeyDown={(e) => {
          if (
            e.key === "Escape" &&
            ["edit", "review", "checking"].includes(step)
          ) {
            e.preventDefault();
            cancel();
          }
        }}
        onSubmit={(e) => {
          e.preventDefault();
          if (step === "edit") void check();
          if (decision || step === "unknown") void save();
        }}
      >
        <h2 tabIndex={-1} ref={headingRef}>
          {decision ? "Review enquiry" : "Add lead"}
        </h2>
        <p>Saving an enquiry gives no permission to call or message anyone.</p>

        {alertMessage && (
          <div ref={alertRef} tabIndex={-1} role="alert">
            <Notice tone="danger">{alertMessage}</Notice>
          </div>
        )}

        {step === "edit" && (
          <div className="ui-form-grid">
            <Field id="lead-name" label="Name" error={fieldErrors.name}>
              <input
                id="lead-name"
                type="text"
                maxLength={80}
                value={fields.name}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={
                  fieldErrors.name ? "lead-name-error" : undefined
                }
                onChange={(e) => updateField("name", e.target.value)}
                required
              />
            </Field>

            <Field
              id="lead-phone"
              label="Phone number"
              hint="Use a 10-digit Indian mobile number (+91)."
              error={fieldErrors.phone}
            >
              {masked ? (
                <div className="ui-masked-number">
                  <span>
                    {normalizedPhoneValue
                      ? `+91 ••••• ••${normalizedPhoneValue.slice(-3)}`
                      : "Check number"}
                  </span>
                  <Button
                    variant="ghost"
                    id="lead-phone"
                    onClick={() => {
                      setMasked(false);
                      updateField("phone", "");
                      focusField("phone");
                    }}
                  >
                    Change number
                  </Button>
                </div>
              ) : (
                <input
                  id="lead-phone"
                  type="tel"
                  inputMode="tel"
                  maxLength={24}
                  value={fields.phone}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={
                    fieldErrors.phone ? "lead-phone-error" : "lead-phone-hint"
                  }
                  onChange={(e) => updateField("phone", e.target.value)}
                  onBlur={() => {
                    if (fields.phone.trim()) setMasked(true);
                  }}
                  required
                />
              )}
            </Field>

            <Field
              id="lead-language"
              label="Language"
              error={fieldErrors.language}
            >
              <select
                id="lead-language"
                value={fields.language}
                aria-invalid={Boolean(fieldErrors.language)}
                aria-describedby={
                  fieldErrors.language ? "lead-language-error" : undefined
                }
                onChange={(e) => updateField("language", e.target.value)}
                required
              >
                <option value="">Choose language</option>
                <option value="Telugu">Telugu</option>
                <option value="Hindi">Hindi</option>
              </select>
            </Field>

            <Field
              id="lead-objective"
              label="Objective"
              error={fieldErrors.objective}
            >
              <select
                id="lead-objective"
                value={fields.objective}
                aria-invalid={Boolean(fieldErrors.objective)}
                aria-describedby={
                  fieldErrors.objective ? "lead-objective-error" : undefined
                }
                onChange={(e) => updateField("objective", e.target.value)}
                required
              >
                <option value="">Choose objective</option>
                <option value="Demo">Book a demo</option>
                <option value="Fees">Discuss fees</option>
              </select>
            </Field>
          </div>
        )}

        {decision && preview && (
          <Stack>
            <Panel subtle>
              <strong>{fields.name.trim()}</strong> · {preview.number} ·{" "}
              {fields.language} ·{" "}
              {fields.objective === "Demo" ? "Book a demo" : "Discuss fees"}
            </Panel>

            {preview.protectionState && (
              <p>
                {preview.protectionState === "pending"
                  ? "Protection pending"
                  : "Stop unconfirmed"}
                . Do not call.
              </p>
            )}
            {preview.stopped && !preview.protectionState && (
              <Notice tone="danger" role="status">
                Sales calls stopped for this number at {company.name}. You can
                save the enquiry. Calls stay blocked for everyone sharing this
                number.
              </Notice>
            )}

            {!preview.matches.length ? (
              <p>No matching number found in {company.name}.</p>
            ) : (
              <fieldset
                className="ui-fieldset"
                onChange={() => setAlertMessage("")}
              >
                <legend>
                  Who is this enquiry for? People can share a number.
                </legend>
                {preview.matches.map((m) => (
                  <label key={m.id} className="ui-radio-option">
                    <input
                      type="radio"
                      name="person"
                      checked={choice === m.id}
                      onChange={() => setChoice(m.id)}
                    />
                    <span>
                      {m.name}
                      <small>
                        {m.number} · Active {company.offer} enquiry
                      </small>
                    </span>
                  </label>
                ))}
                <label className="ui-radio-option">
                  <input
                    type="radio"
                    name="person"
                    checked={choice === "distinct"}
                    onChange={() => setChoice("distinct")}
                  />
                  <span>Someone else shares this number</span>
                </label>
              </fieldset>
            )}

            {selected ? (
              <Panel subtle>
                <Stack gap="sm">
                  <strong>{selected.name}</strong>
                  {choice === "distinct" ? (
                    <p role="alert">
                      This name and number already appear together. We can’t
                      distinguish two people with the same name on a shared
                      number in one enquiry. Check the details or cancel.
                    </p>
                  ) : (
                    <p>
                      This person already has an active {company.offer} enquiry.
                    </p>
                  )}
                  <div className="ui-actions">
                    <ButtonLink
                      variant="primary"
                      to={`/app/leads/${encodeURIComponent(selected.id)}`}
                    >
                      View existing enquiry
                    </ButtonLink>
                    <Button
                      onClick={() => {
                        setChoice("");
                        formRef.current
                          ?.querySelector<HTMLInputElement>("input[type=radio]")
                          ?.focus();
                      }}
                    >
                      Back to matches
                    </Button>
                  </div>
                </Stack>
              </Panel>
            ) : (
              choice === "distinct" && (
                <p>
                  Create a separate contact for {fields.name.trim()}? Their
                  history will stay separate.
                </p>
              )
            )}
          </Stack>
        )}

        {(decision || step === "edit") && (
          <>
            <DescriptionList
              items={[
                { label: "Offer", value: company.offer },
                { label: "Owner", value: `${data.account.name} (you)` },
                { label: "Source", value: "Manual" },
              ]}
            />
            <div
              className="ui-actions"
              onMouseDown={(event) => {
                // Masking replaces the phone input. Avoid moving a pressed
                // button between pointer down and its click.
                if (
                  document.activeElement?.id === "lead-phone" &&
                  event.target instanceof Element &&
                  event.target.closest("button")
                )
                  event.preventDefault();
              }}
            >
              {!selected && (
                <Button variant="primary" type="submit" disabled={pending}>
                  {!decision
                    ? "Check number"
                    : choice === "distinct"
                      ? "Save as new lead"
                      : "Save lead"}
                </Button>
              )}
              {decision && (
                <Button
                  disabled={pending}
                  onClick={() => {
                    setStep("edit");
                    setPreview(undefined);
                    setChoice("");
                    setAlertMessage("");
                  }}
                >
                  Edit details
                </Button>
              )}
              <Button disabled={pending} onClick={cancel}>
                Cancel
              </Button>
            </div>
          </>
        )}

        {pending && (
          <Loading>
            {step === "saving" ? "Saving lead…" : "Checking number…"}
          </Loading>
        )}

        {step === "checking" && (
          <div>
            <Button onClick={cancel}>Cancel</Button>
          </div>
        )}

        {step === "unknown" && (
          <div>
            <Button type="submit" variant="primary">
              Retry save
            </Button>
          </div>
        )}

        {["denied", "conflict", "unknown"].includes(step) && (
          <div>
            <Button onClick={cancel}>Back to leads</Button>
          </div>
        )}
      </form>
    </Panel>
  );
}
