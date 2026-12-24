import { Link, Navigate, useParams } from "react-router-dom";
import type { Workspace } from "@reachout/contracts";
import { PageHeader, Panel, Stack } from "../../shared/ui/Layout";
import { KeyValuePanel, SampleDocument } from "./SampleDocument";

export function Admin({ data }: { data: Workspace }) {
  const { page, id } = useParams();
  const company = data.businesses.find((c) => c.id === id);

  if (page === "businesses") {
    return (
      <Stack>
        <PageHeader title="Businesses" />
        {company ? (
          <>
            <KeyValuePanel
              title={company.name}
              rows={[
                ["Business verification", "Pending"],
                ["Phone allocation", "Not started"],
                ["Calling", "Disabled"],
                ["Rental", "No active rental"],
              ]}
            />
            <div>
              <Link className="ui-link" to="/admin/businesses">
                All businesses
              </Link>
            </div>
          </>
        ) : (
          data.businesses.map((b) => (
            <Link key={b.id} to={`/admin/businesses/${encodeURIComponent(b.id)}`}>
              <Panel>
                {b.name} · {b.city}
              </Panel>
            </Link>
          ))
        )}
      </Stack>
    );
  }

  if (page === "payments") {
    const sample = data.businesses.find((b) => b.id === "sahaja");
    return (
      <Stack className="ui-billing">
        <KeyValuePanel
          title="Payments"
          rows={[
            ["Gateway", "Test only"],
            ["Live transactions", "None"],
            ["Refunds", "Read only"],
          ]}
        />
        {sample && <SampleDocument business={sample.name} />}
      </Stack>
    );
  }

  if (page === "subscriptions") {
    return (
      <KeyValuePanel
        title="Subscriptions"
        rows={data.businesses.map((b) => [b.name, "Sandbox"])}
      />
    );
  }

  if (page !== "dashboard") return <Navigate to="/admin/dashboard" replace />;

  return (
    <Stack>
      <PageHeader title="Platform overview" />
      <KeyValuePanel
        title="Operations"
        rows={[
          ["Fictional businesses", String(data.businesses.length)],
          ["Payment gateway", "Sandbox"],
          ["Live phone routes", "0"],
          ["Provider funding", "Unverified"],
          ["Dispatch gate", "Closed"],
        ]}
      />
      <div>
        <Link className="ui-link" to="/admin/businesses">
          Review businesses
        </Link>
      </div>
    </Stack>
  );
}
