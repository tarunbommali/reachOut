import { useState } from "react";
import { Calendar, Link2, Mail, Plug, Webhook } from "lucide-react";
import type { ConnectorConfig, ConnectorProvider } from "@reachout/contracts";
import { Field } from "../../shared/ui/Field";
import { Notice, Stack } from "../../shared/ui/Layout";
import { Card, Switch } from "./Controls";
import type { EditorProps } from "./employee";

const CONNECTOR_CATALOG: ReadonlyArray<{
  provider: ConnectorProvider;
  name: string;
  category: string;
  description: string;
  icon: typeof Calendar;
  needsUrl?: boolean;
  accountPlaceholder: string;
}> = [
  {
    provider: "google_calendar",
    name: "Google Calendar",
    category: "Calendar",
    description: "Check free slots and book confirmed demo appointments.",
    icon: Calendar,
    accountPlaceholder: "e.g. admissions@business.com",
  },
  {
    provider: "gmail",
    name: "Gmail",
    category: "Email",
    description: "Send booking confirmations and staff handoff alerts.",
    icon: Mail,
    accountPlaceholder: "e.g. team@business.com",
  },
  {
    provider: "zoho_crm",
    name: "Zoho CRM",
    category: "CRM",
    description: "Sync lead profiles, call outcomes, and callback tasks.",
    icon: Plug,
    accountPlaceholder: "e.g. Zoho Org · India DC",
  },
  {
    provider: "hubspot",
    name: "HubSpot",
    category: "CRM",
    description: "Update contact properties and log call summaries.",
    icon: Link2,
    accountPlaceholder: "e.g. HubSpot Portal ID",
  },
  {
    provider: "custom_webhook",
    name: "Custom Webhook",
    category: "API",
    description: "POST structured call outcomes to an approved HTTPS endpoint.",
    icon: Webhook,
    needsUrl: true,
    accountPlaceholder: "e.g. Internal CRM Sync",
  },
];

function isSafeWebhookUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function ConnectorsTab({ employee, update }: EditorProps) {
  const [urlError, setUrlError] = useState("");
  const current = employee.connectors ?? [];

  function getConfig(provider: ConnectorProvider): ConnectorConfig {
    return (
      current.find((c) => c.provider === provider) ?? {
        provider,
        enabled: false,
        accountLabel: "",
        webhookUrl: "",
      }
    );
  }

  function upsert(next: ConnectorConfig) {
    const others = current.filter((c) => c.provider !== next.provider);
    update({ connectors: [...others, next] });
  }

  const enabledCount = current.filter((c) => c.enabled).length;

  return (
    <Stack>
      <Notice tone="neutral">
        Initially limited to approved CRM, Email, Calendar, and SSRF-safe Webhook
        connectors ({enabledCount} enabled for {employee.name}).
      </Notice>

      {urlError && (
        <Notice tone="danger" role="alert">
          {urlError}
        </Notice>
      )}

      {CONNECTOR_CATALOG.map((item) => {
        const cfg = getConfig(item.provider);
        const Icon = item.icon;
        return (
          <Card key={item.provider} title={item.name}>
            <Stack gap="sm">
              <small>
                {item.category} · {item.description}
              </small>
              <div className="ui-row">
                <span className="ui-row" data-justify="start">
                  <Icon size={17} aria-hidden="true" />
                  <span>{cfg.enabled ? "Enabled (draft)" : "Not connected"}</span>
                </span>
                <Switch
                  label={`Enable ${item.name}`}
                  checked={cfg.enabled}
                  change={(enabled: boolean) => upsert({ ...cfg, enabled })}
                />
              </div>

              {cfg.enabled && (
                <div className="ui-form-grid">
                  <Field
                    id={`conn-label-${item.provider}`}
                    label="Account or workspace label"
                  >
                    <input
                      id={`conn-label-${item.provider}`}
                      type="text"
                      maxLength={120}
                      placeholder={item.accountPlaceholder}
                      value={cfg.accountLabel}
                      onChange={(e) =>
                        upsert({ ...cfg, accountLabel: e.target.value })
                      }
                    />
                  </Field>

                  {item.needsUrl && (
                    <Field
                      id={`conn-url-${item.provider}`}
                      label="Webhook URL (HTTPS)"
                      error={urlError || undefined}
                    >
                      <input
                        id={`conn-url-${item.provider}`}
                        type="url"
                        maxLength={500}
                        placeholder="https://api.yourcompany.com/reachout/webhook"
                        value={cfg.webhookUrl}
                        aria-invalid={Boolean(urlError)}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (!isSafeWebhookUrl(value)) {
                            setUrlError(
                              "Use a public https:// URL. Private IPs and localhost are blocked.",
                            );
                            return;
                          }
                          setUrlError("");
                          upsert({ ...cfg, webhookUrl: value });
                        }}
                      />
                    </Field>
                  )}
                </div>
              )}
            </Stack>
          </Card>
        );
      })}
    </Stack>
  );
}
