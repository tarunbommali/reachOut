import { Link } from "react-router-dom";
import type { Workspace } from "@reachout/contracts";
import { ButtonLink } from "../../shared/ui/Button";
import { PageHeader, Panel, Row, Stack } from "../../shared/ui/Layout";
import { KeyValuePanel, SampleDocument } from "./SampleDocument";

export function Preview({ data, page }: { data: Workspace; page: string }) {
  const { billing: b, company } = data;
  const sample = company?.id === "sahaja";

  if (page === "billing" && b) {
    return (
      <Stack className="ui-billing">
        <PageHeader
          title="Subscription and usage"
          subtitle="Growth v2 · Test plan · ₹2,499 per month · No real charges"
        />
        <KeyValuePanel
          title="December 2026 · Sample statement"
          rows={[
            ["Seats in use", `${b.seats} / 5`],
            ["Included", `${b.minutes} min`],
            ["Consumed", `${b.used} min`],
            ["Reserved for callbacks", `${b.reserved} min`],
            ["Available for new work", `${b.minutes - b.used - b.reserved} min`],
          ]}
        />
        {company && <SampleDocument business={company.name} />}
        <div>
          <Link className="ui-link" to="/app/settings">
            Back to settings
          </Link>
        </div>
      </Stack>
    );
  }

  if (page === "settings") {
    return (
      <Stack>
        <PageHeader title="Settings" />
        <KeyValuePanel
          title={company!.name}
          rows={[
            ["Active offer", company!.offer],
            ["Languages", "Telugu and Hindi"],
            ["Phone setup", "Assisted · pending review"],
            ["Live outbound", "Disabled"],
            ["Call recording", "Off"],
            ["Supplier funding", "Test only"],
          ]}
        />
        {b && (
          <div className="ui-actions">
            <ButtonLink to="/app/settings/team">Team</ButtonLink>
            <ButtonLink to="/app/settings/billing">Billing and usage</ButtonLink>
          </div>
        )}
      </Stack>
    );
  }

  if (page === "reports") {
    return (
      <Stack>
        <PageHeader
          title="Reports"
          subtitle="Fictional 14-day cohort · Provisional measurement, separate from today’s work"
        />
        {sample ? (
          <KeyValuePanel
            title="Attendance and outcomes"
            rows={[
              ["Eligible assignments", "100"],
              ["Answered", "60"],
              ["Demos booked", "15"],
              ["Attended appointments", "12"],
              ["Enquiries with attendance", "10 / 100"],
              ["Verified purchases", "3"],
              ["Cost per enquiry with attendance", "₹150"],
            ]}
          />
        ) : (
          <p>No mature cohort.</p>
        )}
      </Stack>
    );
  }

  if (page === "campaigns") {
    return (
      <Stack>
        <PageHeader
          title="Campaigns"
          subtitle="Audience preview only. No prospect calls are queued."
        />
        {sample ? (
          <KeyValuePanel
            title="Weekend Excel · Sample import"
            rows={[
              ["Fictional rows", "10"],
              ["Eligible for simulation", "8"],
              ["Sales calls stopped", "1"],
              ["Missing source", "1"],
            ]}
          />
        ) : (
          <p>No sample audience.</p>
        )}
      </Stack>
    );
  }

  return (
    <Stack>
      <PageHeader
        title="Calls"
        subtitle="Rehearsal examples only. Recordings are off."
      />
      {data.account.role === "reviewer" ? (
        <KeyValuePanel
          title="Masked quality sample"
          rows={[
            ["Call 01", "Telugu · Callback agreed"],
            ["Call 02", "Hindi · Staff requested"],
          ]}
        />
      ) : (
        <Panel>
          <Stack gap="sm">
            <h2>Available inbound scenarios</h2>
            {data.contacts
              .filter(
                (p) =>
                  p.purposes.includes("Demo") && !p.stopped && !p.protection && p.status === "open",
              )
              .map((p) => (
                <Row key={p.id} className="ui-divider-row">
                  <span>{p.number}</span>
                  <Link className="ui-link" to={`/app/calls/${encodeURIComponent(p.id)}`}>
                    Open rehearsal
                  </Link>
                </Row>
              ))}
            <p>Use a customer’s active demo request to rehearse a call.</p>
          </Stack>
        </Panel>
      )}
    </Stack>
  );
}
