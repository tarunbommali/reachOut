-- ReachOut PostgreSQL development schema. Apply in one transaction with npm run db:init.

-- Section: accounts
CREATE TABLE businesses (
  id text PRIMARY KEY,
  name text NOT NULL,
  timezone text NOT NULL DEFAULT 'Asia/Kolkata',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id text PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  password_hash text NOT NULL,
  is_platform_admin boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE memberships (
  id text PRIMARY KEY,
  business_id text NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('OWNER', 'MANAGER', 'STAFF')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deactivated')),
  created_at timestamptz NOT NULL DEFAULT now(),
  backup_id text,
  access_generation integer NOT NULL DEFAULT 0,
  changed_version integer,
  review_only boolean NOT NULL DEFAULT false,
  FOREIGN KEY (business_id,backup_id) REFERENCES memberships(business_id,id),
  UNIQUE (business_id, user_id),
  UNIQUE (business_id, id)
);

CREATE INDEX memberships_user_idx ON memberships(user_id, status);

CREATE TABLE auth_sessions (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  active_business_id text REFERENCES businesses(id) ON DELETE SET NULL,
  refresh_token_hash text NOT NULL UNIQUE,
  family_id text NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX auth_sessions_user_idx ON auth_sessions(user_id, revoked_at);
CREATE INDEX auth_sessions_family_idx ON auth_sessions(family_id);

-- Default free/trial wallet & subscription created atomically on Owner signup
CREATE TABLE wallets (
  business_id text PRIMARY KEY REFERENCES businesses(id) ON DELETE CASCADE,
  credit_balance_paise bigint NOT NULL DEFAULT 0 CHECK (credit_balance_paise >= 0),
  reserved_paise bigint NOT NULL DEFAULT 0 CHECK (reserved_paise >= 0),
  version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE subscriptions (
  id text PRIMARY KEY,
  business_id text NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  plan_code text NOT NULL DEFAULT 'trial',
  status text NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'past_due', 'cancelled')),
  current_period_start timestamptz NOT NULL DEFAULT now(),
  current_period_end timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (business_id)
);

CREATE TABLE auth_audit_logs (
  id text PRIMARY KEY,
  business_id text REFERENCES businesses(id) ON DELETE SET NULL,
  actor_user_id text REFERENCES users(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id text NOT NULL,
  metadata_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX auth_audit_business_idx ON auth_audit_logs(business_id, created_at DESC);

-- Section: employees
-- Keep membership history when access is revoked. Only active members can make edits.
CREATE TABLE workspace_billing (
  business_id text PRIMARY KEY REFERENCES businesses(id) ON DELETE RESTRICT,
  owner_id text NOT NULL, billing_settings jsonb NOT NULL DEFAULT '{}',
  FOREIGN KEY (business_id,owner_id) REFERENCES memberships(business_id,user_id) ON DELETE RESTRICT
);
CREATE TABLE credit_transactions (
  business_id text REFERENCES businesses(id) ON DELETE RESTRICT,
  transaction_id uuid NOT NULL, reference text NOT NULL,
  amount numeric(16,4) NOT NULL CHECK (amount<>0), created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (business_id,transaction_id), UNIQUE (business_id,reference)
);
CREATE VIEW workspace_credit_balances AS
  SELECT b.id AS business_id, coalesce(sum(t.amount),0) AS balance
  FROM businesses b LEFT JOIN credit_transactions t ON t.business_id = b.id GROUP BY b.id;
-- Business lines are distinct from customer phone numbers.
CREATE TABLE business_lines (
  business_id text REFERENCES businesses(id) ON DELETE RESTRICT,
  line_id uuid NOT NULL, provider_ref text NOT NULL, masked_number text NOT NULL,
  PRIMARY KEY (business_id,line_id), UNIQUE (business_id,provider_ref)
);
CREATE TABLE voice_catalog (
  voice_code text PRIMARY KEY, tier text NOT NULL CHECK (tier IN ('STANDARD','PREMIUM')),
  rate_per_min numeric(10,4) NOT NULL CHECK (rate_per_min>=0),
  gender text NOT NULL, mood text NOT NULL, language_support text[] NOT NULL, accent_description text NOT NULL
);
-- Sample catalogue for draft selection only, never used to debit an account.
INSERT INTO voice_catalog VALUES
  ('P09','PREMIUM',6.80,'Male','Confident',ARRAY['English'],'Clear Indian English for account support'),
  ('P12','PREMIUM',6.80,'Female','Warm',ARRAY['Telugu'],'Native Telugu for follow-ups'),
  ('P18','PREMIUM',6.80,'Male','Authoritative',ARRAY['Hindi'],'Measured Hindi for service calls'),
  ('P23','PREMIUM',6.80,'Female','Expressive',ARRAY['Tamil'],'Native Tamil for enquiries'),
  ('P28','PREMIUM',6.80,'Male','Calm',ARRAY['Kannada'],'Soft Kannada for customer support'),
  ('P30','PREMIUM',6.80,'Female','Professional',ARRAY['English'],'Neutral English for bookings'),
  ('S39','STANDARD',5.00,'Female','Friendly',ARRAY['English'],'Conversational English for new leads'),
  ('S18','STANDARD',5.00,'Male','Clear',ARRAY['Malayalam'],'Native Malayalam for appointments'),
  ('S24','STANDARD',5.00,'Female','Soft',ARRAY['Marathi'],'Gentle Marathi for enquiries'),
  ('S51','STANDARD',5.00,'Male','Energetic',ARRAY['Telugu'],'Bright Telugu for admissions'),
  ('S60','STANDARD',5.00,'Female','Conversational',ARRAY['Hindi'],'Everyday Hindi for support');

CREATE TABLE ai_employees (
  business_id text REFERENCES businesses ON DELETE RESTRICT,
  employee_id text NOT NULL, created_by text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  name varchar(50) NOT NULL CHECK (btrim(name)<>''), role varchar(90) NOT NULL,
  status text NOT NULL CHECK (status IN ('LIVE','PAUSED','ARCHIVED')),
  trigger_mode text NOT NULL CHECK (trigger_mode IN ('INSTANT','BULK','INBOUND')),
  is_taking_calls boolean NOT NULL DEFAULT false,
  primary_language text NOT NULL, secondary_languages text[] NOT NULL DEFAULT '{}',
  assigned_phone_number_id uuid, revision integer NOT NULL CHECK(revision>0),
  PRIMARY KEY (business_id,employee_id), UNIQUE (business_id,employee_id,trigger_mode),
  FOREIGN KEY (business_id,created_by) REFERENCES memberships(business_id,user_id) ON DELETE RESTRICT,
  FOREIGN KEY (business_id,assigned_phone_number_id) REFERENCES business_lines ON DELETE RESTRICT,
  CHECK (NOT primary_language=ANY(secondary_languages)),
  CHECK (NOT is_taking_calls OR (status='LIVE' AND assigned_phone_number_id IS NOT NULL))
);
CREATE INDEX employee_directory ON ai_employees (business_id,status,trigger_mode,created_at DESC);
CREATE TABLE employee_revisions (
  business_id text, employee_id text, revision integer CHECK (revision>0), author_id text NOT NULL,
  configuration jsonb NOT NULL, saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (business_id,employee_id,revision),
  FOREIGN KEY (business_id,employee_id) REFERENCES ai_employees ON DELETE CASCADE,
  FOREIGN KEY (business_id,author_id) REFERENCES memberships(business_id,user_id) ON DELETE RESTRICT,
  CHECK (configuration->>'id'=employee_id AND (configuration->>'revision')::integer=revision)
);
ALTER TABLE ai_employees ADD CONSTRAINT current_employee_revision
  FOREIGN KEY (business_id,employee_id,revision) REFERENCES employee_revisions
  ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED;
CREATE TABLE employee_voice_config (
  business_id text, employee_id text, voice_code text NOT NULL REFERENCES voice_catalog ON DELETE RESTRICT,
  ambient_sound_enabled boolean NOT NULL, ambient_preset text NOT NULL
    CHECK (ambient_preset IN ('OFFICE','CALL_CENTRE','RESTAURANT','QUIET_ROOM','RETAIL_STORE')),
  ambient_volume smallint NOT NULL CHECK (ambient_volume BETWEEN 0 AND 100),
  PRIMARY KEY (business_id,employee_id),
  FOREIGN KEY (business_id,employee_id) REFERENCES ai_employees ON DELETE CASCADE
);
CREATE TABLE employee_scripts (
  business_id text, employee_id text, opening_line text NOT NULL, system_prompt text NOT NULL,
  discovery_questions text NOT NULL, objection_handling text NOT NULL, closing_line text NOT NULL,
  natural_spoken boolean NOT NULL, PRIMARY KEY (business_id,employee_id),
  FOREIGN KEY (business_id,employee_id) REFERENCES ai_employees ON DELETE CASCADE
);
CREATE TABLE employee_training_sources (
  business_id text, employee_id text, position integer,
  type text NOT NULL CHECK (type IN ('FAQ','URL','DOCUMENT','TEXT','EXAMPLE')),
  title text NOT NULL, content text NOT NULL, status text NOT NULL DEFAULT 'DRAFT',
  PRIMARY KEY (business_id,employee_id,position),
  FOREIGN KEY (business_id,employee_id) REFERENCES ai_employees ON DELETE CASCADE
);
CREATE TABLE employee_actions (
  business_id text, employee_id text, action_type text
    CHECK(action_type IN ('WEBHOOK','SMS','WHATSAPP','TRANSFER','CRM_UPDATE','BOOKING','API_REQUEST')),
  config_json jsonb NOT NULL DEFAULT '{}', is_enabled boolean NOT NULL DEFAULT false,
  PRIMARY KEY (business_id,employee_id,action_type),
  FOREIGN KEY (business_id,employee_id) REFERENCES ai_employees ON DELETE CASCADE
);
CREATE TABLE employee_outcome_rules (
  business_id text, employee_id text, kind text CHECK (kind IN ('OUTCOME','FIELD','HOT')),
  position integer, label text, field_name text, data_type text,
  is_hot_lead_trigger boolean NOT NULL DEFAULT false,
  PRIMARY KEY (business_id,employee_id,kind,position),
  FOREIGN KEY (business_id,employee_id) REFERENCES ai_employees ON DELETE CASCADE,
  CHECK ((kind='FIELD')=(field_name IS NOT NULL) AND (kind='HOT')=is_hot_lead_trigger)
);

-- Relational targets for future routing and results. Saving a draft creates none of these.
CREATE TABLE employee_campaigns (
  business_id text REFERENCES businesses(id) ON DELETE RESTRICT, campaign_id uuid,
  employee_id text NOT NULL, trigger_mode text NOT NULL DEFAULT 'BULK' CHECK(trigger_mode='BULK'),
  status text NOT NULL, calling_hours jsonb NOT NULL, max_retries integer NOT NULL CHECK(max_retries>=0),
  PRIMARY KEY (business_id,campaign_id),
  FOREIGN KEY (business_id,employee_id,trigger_mode)
    REFERENCES ai_employees(business_id,employee_id,trigger_mode) ON DELETE RESTRICT
);
CREATE INDEX campaigns_employee ON employee_campaigns(business_id,employee_id,status);
CREATE TABLE employee_leads (
  business_id text REFERENCES businesses(id) ON DELETE RESTRICT, lead_id text, campaign_id uuid,
  current_outcome text, is_hot boolean NOT NULL DEFAULT false,
  captured_data_json jsonb NOT NULL DEFAULT '{}', last_contacted_at timestamptz,
  PRIMARY KEY (business_id,lead_id),
  FOREIGN KEY (business_id,campaign_id) REFERENCES employee_campaigns ON DELETE RESTRICT
);
CREATE INDEX leads_campaign ON employee_leads(business_id,campaign_id);
CREATE TABLE employee_call_logs (
  business_id text, call_id uuid, employee_id text NOT NULL, revision integer NOT NULL,
  lead_id text NOT NULL, line_id uuid NOT NULL, direction text NOT NULL CHECK(direction IN ('INBOUND','OUTBOUND')),
  started_at timestamptz NOT NULL, duration_sec integer CHECK(duration_sec>=0), status text NOT NULL,
  transcript text, recording_url text, credits_used numeric(16,4) NOT NULL DEFAULT 0 CHECK(credits_used>=0),
  outcome_label text, extracted_fields_json jsonb NOT NULL DEFAULT '{}',
  PRIMARY KEY (business_id,call_id),
  FOREIGN KEY (business_id,employee_id,revision) REFERENCES employee_revisions ON DELETE RESTRICT,
  FOREIGN KEY (business_id,lead_id) REFERENCES employee_leads ON DELETE RESTRICT,
  FOREIGN KEY (business_id,line_id) REFERENCES business_lines ON DELETE RESTRICT
);
CREATE INDEX calls_employee ON employee_call_logs(business_id,employee_id,started_at DESC);
CREATE INDEX calls_lead ON employee_call_logs(business_id,lead_id,started_at DESC);
CREATE INDEX calls_status ON employee_call_logs(business_id,status,started_at DESC);

-- Section: tasks
CREATE TABLE business_leads (
  business_id text NOT NULL REFERENCES businesses(id) ON DELETE RESTRICT,
  id uuid NOT NULL,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 100),
  phone_last4 text CHECK (phone_last4 ~ '^[0-9]{4}$'),
  PRIMARY KEY (business_id,id)
);

CREATE TABLE business_enquiries (
  business_id text NOT NULL,
  id uuid NOT NULL,
  lead_id uuid NOT NULL,
  purpose text NOT NULL CHECK (length(btrim(purpose)) BETWEEN 1 AND 180),
  private_note text NOT NULL DEFAULT '' CHECK (length(private_note)<=1000),
  reference text,
  assigned_member text,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (business_id,reference),
  FOREIGN KEY (business_id,assigned_member) REFERENCES memberships(business_id,id),
  CHECK ((reference IS NULL) = (details IS NULL)),
  PRIMARY KEY (business_id,id),
  FOREIGN KEY (business_id,lead_id) REFERENCES business_leads ON DELETE RESTRICT
);
CREATE INDEX business_enquiries_lead ON business_enquiries(business_id,lead_id);

CREATE TABLE business_tasks (
  business_id text NOT NULL,
  id uuid NOT NULL,
  enquiry_id uuid NOT NULL,
  -- NULL represents owner-supervised emergency recovery, never an inactive member.
  assigned_to text,
  due_at timestamptz NOT NULL,
  version integer NOT NULL CHECK (version>0),
  PRIMARY KEY (business_id,id),
  FOREIGN KEY (business_id,enquiry_id) REFERENCES business_enquiries ON DELETE RESTRICT,
  FOREIGN KEY (business_id,assigned_to) REFERENCES memberships(business_id,id) ON DELETE RESTRICT
);
CREATE INDEX business_tasks_enquiry ON business_tasks(business_id,enquiry_id);
CREATE INDEX business_tasks_assignee ON business_tasks(business_id,assigned_to,due_at,id);
CREATE INDEX business_tasks_due ON business_tasks(business_id,due_at,id);

-- One event per version doubles as the idempotency receipt. Names are captured
-- at assignment time. Never replay a stored customer response.
CREATE TABLE task_assignment_events (
  business_id text NOT NULL,
  task_id uuid NOT NULL,
  version integer NOT NULL CHECK (version>0),
  actor_id text NOT NULL,
  from_id text,
  to_id text,
  actor_name text NOT NULL,
  from_name text,
  to_name text NOT NULL,
  reason text CHECK (reason IN ('Shift change','Language support','Specialist review','Workload balance','Staff coverage')),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  request_key text NOT NULL,
  fingerprint text NOT NULL,
  PRIMARY KEY (business_id,task_id,version),
  UNIQUE (business_id,actor_id,request_key),
  FOREIGN KEY (business_id,task_id) REFERENCES business_tasks ON DELETE RESTRICT,
  FOREIGN KEY (business_id,actor_id) REFERENCES memberships(business_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (business_id,from_id) REFERENCES memberships(business_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (business_id,to_id) REFERENCES memberships(business_id,id) ON DELETE RESTRICT,
  CHECK ((version=1 AND to_id IS NOT NULL AND from_id IS NULL AND from_name IS NULL AND reason IS NULL)
      OR (version>1 AND from_name IS NOT NULL AND from_id IS DISTINCT FROM to_id AND reason IS NOT NULL
        AND (reason='Staff coverage' OR (from_id IS NOT NULL AND to_id IS NOT NULL))))
);
ALTER TABLE business_tasks ADD CONSTRAINT current_task_event
  FOREIGN KEY (business_id,id,version) REFERENCES task_assignment_events(business_id,task_id,version)
  DEFERRABLE INITIALLY DEFERRED;

-- Section: operations
-- Enquiry work extends the same business-owned leads as scheduled callbacks.

CREATE INDEX enquiry_queue ON business_enquiries(business_id,assigned_member,created_at) WHERE reference IS NOT NULL;

CREATE TABLE business_operations (
  business_id text PRIMARY KEY REFERENCES businesses ON DELETE CASCADE,
  version integer NOT NULL DEFAULT 1,
  offer text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  booking_date date,
  invitations jsonb NOT NULL DEFAULT '[]',
  changes jsonb NOT NULL DEFAULT '[]',
  imports jsonb NOT NULL DEFAULT '[]',
  audit jsonb NOT NULL DEFAULT '[]',
  stops jsonb NOT NULL DEFAULT '[]'
);
CREATE TABLE business_receipts (
  business_id text NOT NULL,
  actor_id text NOT NULL,
  request_key text NOT NULL,
  fingerprint text NOT NULL,
  receipt jsonb NOT NULL,
  PRIMARY KEY (business_id,actor_id,request_key),
  FOREIGN KEY (business_id,actor_id) REFERENCES memberships(business_id,id)
);
-- A stop recorded during an outage has no staff membership.
CREATE TABLE stop_recovery_receipts (
  business_id text NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  request_key text NOT NULL,
  fingerprint text NOT NULL,
  receipt jsonb NOT NULL,
  PRIMARY KEY (business_id, request_key)
);

CREATE TABLE import_reviews (
  business_id text NOT NULL,
  actor_id text NOT NULL,
  id uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  review jsonb NOT NULL,
  PRIMARY KEY (business_id,actor_id,id),
  FOREIGN KEY (business_id,actor_id) REFERENCES memberships(business_id,id)
);
CREATE TABLE callback_reschedules (
  business_id text NOT NULL, task_id uuid NOT NULL, actor_id text NOT NULL,
  request_key text NOT NULL, old_due timestamptz NOT NULL, new_due timestamptz NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(business_id,actor_id,request_key),
  FOREIGN KEY(business_id,task_id) REFERENCES business_tasks(business_id,id),
  FOREIGN KEY(business_id,actor_id) REFERENCES memberships(business_id,id)
);

CREATE TABLE operations_instance (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  instance_id uuid NOT NULL DEFAULT gen_random_uuid(),
  schema_checksum text NOT NULL CHECK (length(schema_checksum) = 64)
);
-- WP03.2: retained upgrade starts here
ALTER TABLE memberships
  ADD COLUMN manage_transfer_reasons boolean NOT NULL DEFAULT false,
  ADD UNIQUE (business_id,id,user_id),
  ADD CHECK (NOT manage_transfer_reasons OR (role='MANAGER' AND status='active'));

CREATE FUNCTION clear_transfer_delegation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.role <> 'MANAGER' OR NEW.status <> 'active' THEN
    NEW.manage_transfer_reasons := false;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER clear_delegation BEFORE UPDATE OF role,status ON memberships
  FOR EACH ROW EXECUTE FUNCTION clear_transfer_delegation();

CREATE TABLE staff_reasons (
  business_id text NOT NULL REFERENCES businesses ON DELETE CASCADE,
  id text NOT NULL CHECK (btrim(id)<>''),
  category text NOT NULL CHECK (category IN ('access','transfer')),
  label text NOT NULL CHECK (label=btrim(label) AND length(label) BETWEEN 1 AND 100),
  system_code text CHECK (system_code IS NULL OR (system_code='staff_coverage' AND category='transfer'
    AND id='staff_coverage' AND label='Staff coverage' AND retired_at IS NULL)),
  author_id text,
  version integer NOT NULL DEFAULT 1 CHECK (version>0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  retired_at timestamptz,
  PRIMARY KEY (business_id,id),
  UNIQUE (business_id,system_code),
  FOREIGN KEY (business_id,author_id) REFERENCES memberships(business_id,id),
  CHECK ((lower(label)='staff coverage' OR id='staff_coverage') = (system_code IS NOT NULL)),
  CHECK (updated_at>=created_at AND retired_at>=created_at)
);
CREATE UNIQUE INDEX current_staff_label ON staff_reasons(business_id,category,lower(label))
  WHERE retired_at IS NULL;

CREATE FUNCTION seed_staff_reasons(b text) RETURNS void LANGUAGE sql AS $$
  INSERT INTO staff_reasons(business_id,id,category,label,system_code) VALUES
    (b,'departure','access','Staff departure',NULL),
    (b,'responsibilities','access','Responsibilities changed',NULL),
    (b,'concern','access','Access concern',NULL),
    (b,'temporary','access','Temporary cover',NULL),
    (b,'shift','transfer','Shift change',NULL),
    (b,'language','transfer','Language support',NULL),
    (b,'specialist','transfer','Specialist review',NULL),
    (b,'workload','transfer','Workload balance',NULL),
    (b,'staff_coverage','transfer','Staff coverage','staff_coverage')
$$;
SELECT seed_staff_reasons(id) FROM businesses;
CREATE FUNCTION seed_business_reasons() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM seed_staff_reasons(NEW.id);
  RETURN NEW;
END $$;
CREATE TRIGGER seed_reasons AFTER INSERT ON businesses
  FOR EACH ROW EXECUTE FUNCTION seed_business_reasons();

CREATE FUNCTION protect_staff_reason() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.system_code IS NOT NULL AND EXISTS (SELECT FROM businesses WHERE id=OLD.business_id) THEN
    RAISE EXCEPTION 'Protected staff reason';
  END IF;
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  IF (OLD.business_id,OLD.id,OLD.category) IS DISTINCT FROM (NEW.business_id,NEW.id,NEW.category) THEN
    RAISE EXCEPTION 'Immutable reason identity';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_reason BEFORE UPDATE OR DELETE ON staff_reasons
  FOR EACH ROW EXECUTE FUNCTION protect_staff_reason();

-- Keep every historical label. Only new events must resolve to a current choice.
ALTER TABLE task_assignment_events
  DROP CONSTRAINT task_assignment_events_reason_check,
  DROP CONSTRAINT task_assignment_events_check,
  ADD COLUMN reason_id text,
  ADD FOREIGN KEY (business_id,reason_id) REFERENCES staff_reasons(business_id,id),
  ADD CHECK ((version=1 AND to_id IS NOT NULL AND from_id IS NULL AND from_name IS NULL
              AND reason IS NULL AND reason_id IS NULL)
    OR (version>1 AND from_name IS NOT NULL AND from_id IS DISTINCT FROM to_id AND reason IS NOT NULL
        AND (reason_id IS NOT DISTINCT FROM 'staff_coverage' OR (from_id IS NOT NULL AND to_id IS NOT NULL)))) NOT VALID;
UPDATE task_assignment_events e SET reason_id=r.id FROM staff_reasons r
  WHERE r.business_id=e.business_id AND r.category='transfer' AND r.label=e.reason;
ALTER TABLE task_assignment_events VALIDATE CONSTRAINT task_assignment_events_check;

CREATE FUNCTION resolve_transfer_reason() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.version>1 THEN
    SELECT id INTO STRICT NEW.reason_id FROM staff_reasons
      WHERE business_id=NEW.business_id AND category='transfer' AND retired_at IS NULL
        AND label=NEW.reason AND (NEW.reason_id IS NULL OR id=NEW.reason_id) FOR SHARE;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER transfer_snapshot BEFORE INSERT ON task_assignment_events
  FOR EACH ROW EXECUTE FUNCTION resolve_transfer_reason();

CREATE TABLE invitations (
  business_id text NOT NULL REFERENCES businesses ON DELETE CASCADE,
  id uuid NOT NULL,
  email text NOT NULL CHECK (email=lower(btrim(email)) AND email<>''),
  issuer_id text NOT NULL,
  user_id text REFERENCES users(id),
  member_id text,
  role text NOT NULL CHECK (role IN ('manager','representative','reviewer')),
  policy_revision text NOT NULL CHECK (btrim(policy_revision)<>''),
  issued_at timestamptz NOT NULL,
  original_expires_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL CHECK (expires_at<=original_expires_at),
  status text NOT NULL CHECK (status IN ('pending','accepted','expired','revoked','replaced')),
  version integer NOT NULL DEFAULT 1 CHECK (version>0),
  accepted_request_key text,
  accepted_generation integer CHECK (accepted_generation>=0),
  PRIMARY KEY (business_id,id),
  UNIQUE (business_id,member_id,accepted_request_key),
  FOREIGN KEY (business_id,issuer_id) REFERENCES memberships(business_id,id),
  FOREIGN KEY (business_id,member_id,user_id) REFERENCES memberships(business_id,id,user_id),
  FOREIGN KEY (business_id,member_id,accepted_request_key)
    REFERENCES business_receipts(business_id,actor_id,request_key),
  CHECK (member_id IS NULL OR user_id IS NOT NULL),
  CHECK (original_expires_at>issued_at),
  CHECK ((status='accepted' AND member_id IS NOT NULL AND accepted_request_key IS NOT NULL)
     OR (status<>'accepted' AND accepted_request_key IS NULL AND accepted_generation IS NULL))
);
CREATE UNIQUE INDEX pending_recipient ON invitations(business_id,email) WHERE status='pending';

-- Inner joins are checked against the source count below. Never guess a missing grant.
INSERT INTO invitations(business_id,id,email,issuer_id,user_id,member_id,role,policy_revision,
  issued_at,original_expires_at,expires_at,status,accepted_request_key,accepted_generation)
SELECT o.business_id,(i->>'id')::uuid,lower(btrim(u.email)),i->>'issuerId',m.user_id,m.id,
  i->>'role','local-24h-v1',(i->>'issuedAt')::timestamptz,(i->>'expiresAt')::timestamptz,
  (i->>'expiresAt')::timestamptz,
  CASE WHEN i->>'status'='withdrawn' THEN 'revoked'
       WHEN i->>'status'='pending' AND (i->>'expiresAt')::timestamptz<=now() THEN 'expired'
       WHEN i->>'status' IN ('pending','accepted') THEN i->>'status' END,
  r.request_key,
  CASE WHEN m.changed_version=(r.receipt->>'version')::integer AND m.status='active'
       THEN m.access_generation END
FROM business_operations o CROSS JOIN LATERAL jsonb_array_elements(o.invitations) i
JOIN memberships m ON m.id=i->>'memberId'
JOIN users u ON u.id=m.user_id
LEFT JOIN business_receipts r ON r.business_id=m.business_id AND r.actor_id=m.id
  AND i->>'status'='accepted' AND i->>'acceptedKey'=encode(sha256(convert_to(r.request_key,'UTF8')),'hex')
  AND r.fingerprint=encode(sha256(convert_to('[0,{"type":"accept","invitationId":"' || (i->>'id') || '"}]','UTF8')),'hex')
  AND (r.receipt->>'version')::integer>0
WHERE m.business_id=o.business_id AND o.business_id=i->>'businessId';

DO $$
BEGIN
  IF (SELECT count(*) FROM invitations) <>
     (SELECT coalesce(sum(jsonb_array_length(invitations)),0) FROM business_operations)
     OR EXISTS (SELECT FROM invitations i JOIN memberships m ON m.id=i.member_id
                WHERE i.status='pending' AND m.status='active') THEN
    RAISE EXCEPTION 'Unresolved legacy invitations';
  END IF;
END $$;

CREATE FUNCTION guard_invitation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='UPDATE' AND (OLD.status<>'pending' OR NEW.expires_at>OLD.expires_at
      OR NEW.original_expires_at<>OLD.original_expires_at OR NEW.version<>OLD.version+1
      OR (NEW.business_id,NEW.id,NEW.email,NEW.issuer_id,NEW.issued_at,NEW.role)
          IS DISTINCT FROM (OLD.business_id,OLD.id,OLD.email,OLD.issuer_id,OLD.issued_at,OLD.role)) THEN
    RAISE EXCEPTION 'Closed or invalid invitation transition';
  END IF;
  IF NEW.status='pending' AND EXISTS (
    SELECT FROM memberships m JOIN users u ON u.id=m.user_id
    WHERE m.business_id=NEW.business_id AND m.status='active'
      AND (m.user_id=NEW.user_id OR lower(btrim(u.email))=NEW.email)
  ) THEN RAISE EXCEPTION 'Already active'; END IF;
  IF NEW.user_id IS NOT NULL AND NOT EXISTS (
    SELECT FROM users WHERE id=NEW.user_id AND lower(btrim(email))=NEW.email
  ) THEN RAISE EXCEPTION 'Recipient mismatch'; END IF;
  IF NEW.status='accepted' AND NOT EXISTS (
    SELECT FROM memberships WHERE business_id=NEW.business_id AND id=NEW.member_id
      AND status='active' AND access_generation=NEW.accepted_generation
  ) THEN RAISE EXCEPTION 'Missing acceptance grant'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER invitation_guard BEFORE INSERT OR UPDATE ON invitations
  FOR EACH ROW EXECUTE FUNCTION guard_invitation();

CREATE FUNCTION preserve_legacy_offers() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (TG_OP='INSERT' AND NEW.invitations<>'[]'::jsonb)
     OR (TG_OP='UPDATE' AND NEW.invitations IS DISTINCT FROM OLD.invitations) THEN
    RAISE EXCEPTION 'Legacy invitations are read only';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER legacy_invitation_guard BEFORE INSERT OR UPDATE OF invitations ON business_operations
  FOR EACH ROW EXECUTE FUNCTION preserve_legacy_offers();
