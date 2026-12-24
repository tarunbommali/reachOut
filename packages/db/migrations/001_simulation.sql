-- Local stage A only. No external provider data belongs in these tables.
CREATE TABLE simulation_workspaces (
  business_id text PRIMARY KEY,
  snapshot jsonb NOT NULL CHECK (snapshot->'company'->>'id' IS NOT NULL AND snapshot->'company'->>'id'=business_id)
);
CREATE TABLE simulation_receipts (
  business_id text NOT NULL REFERENCES simulation_workspaces,
  actor_id text NOT NULL,
  request_key text NOT NULL,
  fingerprint text NOT NULL,
  receipt jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (business_id,actor_id,request_key)
);
CREATE TABLE simulation_outbox (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  business_id text NOT NULL,
  actor_id text NOT NULL,
  request_key text NOT NULL,
  kind text NOT NULL CHECK (kind='simulation.recorded'),
  processed_at timestamptz,
  FOREIGN KEY (business_id, actor_id, request_key)
    REFERENCES simulation_receipts(business_id, actor_id, request_key),
  UNIQUE (business_id, actor_id, request_key)
);
CREATE INDEX simulation_pending ON simulation_outbox(id) WHERE processed_at IS NULL;
