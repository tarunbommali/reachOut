-- Stage A. Leave 001 and all receipt keys intact. The runner wraps DDL,
-- backfill, validation and the migration ledger in one transaction.
CREATE TABLE simulation_control (id integer PRIMARY KEY CHECK(id=1), environment text NOT NULL);
CREATE TABLE phone_numbers (
  business_id text NOT NULL REFERENCES simulation_workspaces,
  phone_id text NOT NULL,
  masked_number text NOT NULL CHECK (masked_number !~ '[0-9]{4}'),
  PRIMARY KEY(business_id,phone_id)
);
CREATE TABLE contacts (
  business_id text NOT NULL REFERENCES simulation_workspaces,
  contact_id text NOT NULL,
  position integer NOT NULL,
  profile jsonb NOT NULL CHECK (NOT (profile ?| array['id','phoneId','number','status','time','purposes','reviewDue','slot','booking','enquiry','stopped'])),
  PRIMARY KEY(business_id,contact_id)
);
CREATE TABLE contact_phones (
  business_id text NOT NULL, contact_id text NOT NULL, phone_id text NOT NULL,
  PRIMARY KEY(business_id,contact_id),
  FOREIGN KEY(business_id,contact_id) REFERENCES contacts ON DELETE CASCADE,
  FOREIGN KEY(business_id,phone_id) REFERENCES phone_numbers
);
CREATE INDEX household_links ON contact_phones(business_id,phone_id,contact_id);
CREATE TABLE enquiries (
  business_id text NOT NULL, contact_id text NOT NULL, enquiry_id text NOT NULL,
  source text NOT NULL CHECK (source IN ('manual','csv','fixture')),
  original_owner text NOT NULL, offer text NOT NULL, details jsonb,
  PRIMARY KEY(business_id,enquiry_id), UNIQUE(business_id,contact_id),
  FOREIGN KEY(business_id,contact_id) REFERENCES contacts ON DELETE CASCADE,
  CHECK ((source='fixture') = (details IS NULL))
);
CREATE TABLE callbacks (
  business_id text NOT NULL, contact_id text NOT NULL, revision integer NOT NULL CHECK (revision>0),
  status text NOT NULL CHECK(status IN ('new','open','stopped','cancelled','fulfilled','help','reviewed')),
  due text, review_due text, objectives text[] NOT NULL,
  booking text NOT NULL CHECK(booking IN ('none','pending','confirmed')), slot text,
  PRIMARY KEY(business_id,contact_id),
  FOREIGN KEY(business_id,contact_id) REFERENCES enquiries(business_id,contact_id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX held_slot ON callbacks(business_id,slot) WHERE slot IS NOT NULL;
CREATE TABLE suppressions (
  business_id text NOT NULL, phone_id text NOT NULL, scope text NOT NULL DEFAULT 'business-sales' CHECK (scope='business-sales'),
  PRIMARY KEY(business_id,phone_id),
  FOREIGN KEY(business_id,phone_id) REFERENCES phone_numbers
);
CREATE TABLE stop_audit (
  business_id text NOT NULL, phone_id text NOT NULL, operation_id text NOT NULL,
  source text NOT NULL CHECK(source IN ('legacy','staff','emergency')),
  actor_ref text, authority text, occurred_at text, recovered_at text,
  reason text NOT NULL DEFAULT 'sales-stop', policy text NOT NULL DEFAULT 'stage-a-v1',
  PRIMARY KEY(business_id,operation_id),
  FOREIGN KEY(business_id,phone_id) REFERENCES suppressions,
  CHECK (source='legacy' OR (occurred_at IS NOT NULL AND actor_ref IS NOT NULL))
);
CREATE INDEX stop_timeline ON stop_audit(business_id,phone_id,occurred_at);
CREATE TABLE mock_attempts (
  business_id text NOT NULL, attempt_id text NOT NULL, phone_id text NOT NULL,
  contact_id text NOT NULL, revision integer NOT NULL, generation integer NOT NULL,
  phase text NOT NULL CHECK(phase IN ('authorized','cancelled','unknown')),
  PRIMARY KEY(business_id,attempt_id),
  FOREIGN KEY(business_id,phone_id) REFERENCES phone_numbers
);
CREATE UNIQUE INDEX mock_phone_reservation ON mock_attempts(business_id,phone_id)
  WHERE phase IN ('authorized','unknown');

CREATE TEMP TABLE legacy_people ON COMMIT DROP AS
 SELECT w.business_id, (ord-1)::integer AS position, p, w.snapshot->'company'->>'offer' AS offer
 FROM simulation_workspaces w, jsonb_array_elements(w.snapshot->'contacts') WITH ORDINALITY AS a(p,ord);
INSERT INTO phone_numbers SELECT DISTINCT business_id,p->>'phoneId',p->>'number' FROM legacy_people;
INSERT INTO contacts SELECT business_id,p->>'id',position,
  p - array['id','phoneId','number','status','time','purposes','reviewDue','slot','booking','enquiry','stopped'] FROM legacy_people;
INSERT INTO contact_phones SELECT business_id,p->>'id',p->>'phoneId' FROM legacy_people;
INSERT INTO enquiries SELECT business_id,p->>'id',coalesce(p->'enquiry'->>'id','fixture-'||(p->>'id')),
  coalesce(p->'enquiry'->>'source','fixture'),coalesce(p->'enquiry'->>'originalOwner',p->'transfers'->0->>'from',p->>'owner'),
  coalesce(p->'enquiry'->>'offer',offer), (p->'enquiry') - array['id','source','originalOwner','offer'] FROM legacy_people;
INSERT INTO suppressions(business_id,phone_id)
  SELECT DISTINCT business_id,p->>'phoneId' FROM legacy_people WHERE (p->>'stopped')::boolean OR p->>'status'='stopped';
INSERT INTO stop_audit(business_id,phone_id,operation_id,source)
  SELECT business_id,phone_id,'legacy-'||phone_id,'legacy' FROM suppressions;
INSERT INTO callbacks SELECT a.business_id,p->>'id',1,
  CASE WHEN p->>'status'='open' AND s.phone_id IS NOT NULL THEN 'stopped' ELSE p->>'status' END,
  p->>'time',p->>'reviewDue',ARRAY(SELECT jsonb_array_elements_text(p->'purposes')),p->>'booking',p->>'slot'
  FROM legacy_people a LEFT JOIN suppressions s ON a.business_id=s.business_id AND p->>'phoneId'=s.phone_id;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM simulation_workspaces WHERE jsonb_typeof(snapshot->'contacts') IS DISTINCT FROM 'array')
     OR (SELECT count(*) FROM legacy_people) <> (SELECT count(*) FROM callbacks)
  THEN RAISE EXCEPTION 'Invalid Stage A legacy records'; END IF;
END $$;
UPDATE simulation_workspaces SET snapshot=snapshot-'contacts';
ALTER TABLE simulation_workspaces ADD CONSTRAINT header_only CHECK (NOT(snapshot ?| array['contacts','stops','attempts','holds']));
