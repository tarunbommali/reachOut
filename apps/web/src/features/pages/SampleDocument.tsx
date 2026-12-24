import { useState } from "react";
import { Printer } from "lucide-react";
import { BrandMark } from "../../shared/ui/BrandMark";
import { Button } from "../../shared/ui/Button";
import { Panel, Row, Stack } from "../../shared/ui/Layout";

export function KeyValuePanel({
  title,
  rows,
}: {
  title: string;
  rows: string[][];
}) {
  return (
    <Panel>
      <Stack gap="sm">
        <h2>{title}</h2>
        {rows.map(([label, value]) => (
          <Row className="ui-divider-row" key={label}>
            <span>{label}</span>
            <b>{value}</b>
          </Row>
        ))}
      </Stack>
    </Panel>
  );
}

export function SampleDocument({ business }: { business: string }) {
  const [receipt, setReceipt] = useState(false);
  return (
    <Panel className="ui-sample-document">
      <Stack>
        <Row className="ui-print-controls">
          <div className="ui-actions" role="group" aria-label="Sample document">
            <Button aria-pressed={!receipt} onClick={() => setReceipt(false)}>
              Invoice
            </Button>
            <Button aria-pressed={receipt} onClick={() => setReceipt(true)}>
              Receipt
            </Button>
          </div>
          <Button onClick={() => window.print()}>
            <Printer size={17} />
            Print or save PDF
          </Button>
        </Row>
        <article>
          <Row>
            <BrandMark mono />
            <h2>Sample {receipt ? "receipt" : "invoice"}</h2>
          </Row>
          <Row className="ui-divider-row">
            <strong>{business}</strong>
            <span>1–31 December 2026</span>
          </Row>
          <Row className="ui-divider-row">
            <span>Growth v2 · Monthly subscription</span>
            <b>₹2,499</b>
          </Row>
          <Row className="ui-divider-row">
            <strong>{receipt ? "Simulated payment" : "Invoice total"}</strong>
            <strong>₹2,499</strong>
          </Row>
          <p>Simulation only. No money was collected.</p>
        </article>
      </Stack>
    </Panel>
  );
}
