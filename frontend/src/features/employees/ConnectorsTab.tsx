import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Check,
  Link2,
  Mail,
  Plug,
  Plus,
  Webhook,
  X,
} from "lucide-react";
import type { ConnectorConfig, ConnectorProvider } from "@reachout/contracts";
import { Button } from "../../shared/ui/Button";
import { Field } from "../../shared/ui/Field";
import { Stack } from "../../shared/ui/Layout";
import type { EditorProps } from "./employee";

type ConnectorTone = "accent" | "success" | "warning" | "danger" | "neutral";

const CONNECTOR_CATALOG: ReadonlyArray<{
  provider: ConnectorProvider;
  name: string;
  vendor: string;
  category: string;
  description: string;
  tone: ConnectorTone;
  icon: typeof Calendar;
  needsUrl?: boolean;
  accountPlaceholder: string;
}> = [
  {
    provider: "google_calendar",
    name: "Google Calendar",
    vendor: "Google",
    category: "Calendar",
    description: "Check free slots and book confirmed demo appointments.",
    tone: "accent",
    icon: Calendar,
    accountPlaceholder: "e.g. admissions@business.com",
  },
  {
    provider: "gmail",
    name: "Gmail",
    vendor: "Google",
    category: "Email",
    description: "Send booking confirmations and staff handoff alerts.",
    tone: "danger",
    icon: Mail,
    accountPlaceholder: "e.g. team@business.com",
  },
  {
    provider: "zoho_crm",
    name: "Zoho CRM",
    vendor: "Zoho Corp",
    category: "CRM",
    description: "Sync lead profiles, call outcomes, and callback tasks.",
    tone: "warning",
    icon: Plug,
    accountPlaceholder: "e.g. Zoho Org · India DC",
  },
  {
    provider: "hubspot",
    name: "HubSpot",
    vendor: "HubSpot",
    category: "CRM",
    description: "Update contact properties and log call summaries.",
    tone: "success",
    icon: Link2,
    accountPlaceholder: "e.g. HubSpot Portal ID",
  },
  {
    provider: "custom_webhook",
    name: "Custom Webhook",
    vendor: "HTTPS API",
    category: "API",
    description: "POST structured call outcomes to an approved HTTPS endpoint.",
    tone: "neutral",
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
  const [activeProvider, setActiveProvider] = useState<ConnectorProvider | null>(
    null,
  );
  const [draftLabel, setDraftLabel] = useState("");
  const [draftUrl, setDraftUrl] = useState("");
  const [urlError, setUrlError] = useState("");
  const triggerRef = useRef<HTMLButtonElement | null>(null);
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

  function openModal(provider: ConnectorProvider, button: HTMLButtonElement) {
    const cfg = getConfig(provider);
    triggerRef.current = button;
    setDraftLabel(cfg.accountLabel);
    setDraftUrl(cfg.webhookUrl);
    setUrlError("");
    setActiveProvider(provider);
  }

  function closeModal() {
    setActiveProvider(null);
    setUrlError("");
    requestAnimationFrame(() => triggerRef.current?.focus());
  }

  useEffect(() => {
    if (!activeProvider) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProvider]);

  const activeItem = activeProvider
    ? CONNECTOR_CATALOG.find((item) => item.provider === activeProvider) ?? null
    : null;
  const activeConfig = activeProvider ? getConfig(activeProvider) : null;

  function handleConnect() {
    if (!activeItem) return;
    if (activeItem.needsUrl && !draftUrl.trim()) {
      setUrlError("Enter an HTTPS endpoint URL to connect this webhook.");
      return;
    }
    if (activeItem.needsUrl && !isSafeWebhookUrl(draftUrl)) {
      setUrlError(
        "Use a public HTTP(S) URL. Localhost and private IP ranges are blocked.",
      );
      return;
    }
    upsert({
      provider: activeItem.provider,
      enabled: true,
      accountLabel: draftLabel.trim(),
      webhookUrl: draftUrl.trim(),
    });
    closeModal();
  }

  function handleDisconnect() {
    if (!activeItem) return;
    upsert({
      provider: activeItem.provider,
      enabled: false,
      accountLabel: "",
      webhookUrl: "",
    });
    closeModal();
  }

  return (
    <Stack>
      <div className="ui-connector-grid">
        {CONNECTOR_CATALOG.map((item) => {
          const cfg = getConfig(item.provider);
          const Icon = item.icon;
          return (
            <button
              key={item.provider}
              type="button"
              className="ui-connector-tile"
              data-connected={cfg.enabled || undefined}
              onClick={(e) => openModal(item.provider, e.currentTarget)}
            >
              <span
                className="ui-connector-icon"
                data-tone={item.tone}
                aria-hidden="true"
              >
                <Icon size={20} />
              </span>
              <span className="ui-connector-body">
                <strong>{item.name}</strong>
                <small>
                  {cfg.enabled && cfg.accountLabel
                    ? `Connected · ${cfg.accountLabel}`
                    : item.description}
                </small>
              </span>
              <span className="ui-connector-action" aria-hidden="true">
                {cfg.enabled ? <Check size={16} /> : <Plus size={18} />}
              </span>
            </button>
          );
        })}
      </div>

      {activeItem && activeConfig && (
        <div
          className="ui-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            className="ui-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="connector-modal-title"
          >
            <button
              type="button"
              className="ui-modal-close"
              aria-label="Close connector dialog"
              onClick={closeModal}
            >
              <X size={18} />
            </button>

            <div className="ui-modal-hero">
              <span
                className="ui-connector-icon"
                data-tone={activeItem.tone}
                data-size="lg"
                aria-hidden="true"
              >
                <activeItem.icon size={26} />
              </span>
              <h2 id="connector-modal-title">{activeItem.name}</h2>
              <p>{activeItem.description}</p>
              <small>
                By {activeItem.vendor} · {activeItem.category}
              </small>
            </div>

            <Stack gap="sm">
              <Field
                id={`conn-label-${activeItem.provider}`}
                label="Account or workspace label"
              >
                <input
                  id={`conn-label-${activeItem.provider}`}
                  type="text"
                  maxLength={120}
                  placeholder={activeItem.accountPlaceholder}
                  value={draftLabel}
                  onChange={(e) => setDraftLabel(e.target.value)}
                />
              </Field>

              {activeItem.needsUrl && (
                <Field
                  id={`conn-url-${activeItem.provider}`}
                  label="Webhook URL (HTTPS)"
                  error={urlError || undefined}
                >
                  <input
                    id={`conn-url-${activeItem.provider}`}
                    type="url"
                    maxLength={500}
                    placeholder="https://api.yourcompany.com/reachout/webhook"
                    value={draftUrl}
                    aria-invalid={Boolean(urlError) || undefined}
                    onChange={(e) => {
                      setDraftUrl(e.target.value);
                      if (urlError) setUrlError("");
                    }}
                  />
                </Field>
              )}

              <Button variant="primary" fullWidth onClick={handleConnect}>
                {activeConfig.enabled
                  ? `Update ${activeItem.name}`
                  : `Connect ${activeItem.name}`}
              </Button>

              {activeConfig.enabled ? (
                <Button variant="secondary" fullWidth onClick={handleDisconnect}>
                  Disconnect {activeItem.name}
                </Button>
              ) : (
                <Button variant="secondary" fullWidth onClick={closeModal}>
                  Continue without account
                </Button>
              )}
            </Stack>
          </div>
        </div>
      )}
    </Stack>
  );
}
