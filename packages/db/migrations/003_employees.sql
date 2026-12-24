-- 001 and 002 own the workspace, customer contacts and masked customer numbers.
-- Staff references identify authors. Access still comes from current workspace membership.
CREATE TABLE workspace_users (
  business_id text REFERENCES simulation_workspaces ON DELETE RESTRICT,
  user_id text NOT NULL, PRIMARY KEY (business_id,user_id)
);
CREATE TABLE workspace_billing (
  business_id text PRIMARY KEY REFERENCES simulation_workspaces ON DELETE RESTRICT,
  owner_id text NOT NULL, billing_settings jsonb NOT NULL DEFAULT '{}',
  FOREIGN KEY (business_id,owner_id) REFERENCES workspace_users ON DELETE RESTRICT
);
CREATE TABLE credit_transactions (
  business_id text REFERENCES simulation_workspaces ON DELETE RESTRICT,
  transaction_id uuid NOT NULL, reference text NOT NULL,
  amount numeric(16,4) NOT NULL CHECK (amount<>0), created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (business_id,transaction_id), UNIQUE (business_id,reference)
);
CREATE VIEW workspace_credit_balances AS
  SELECT w.business_id,coalesce(sum(t.amount),0) AS balance
  FROM simulation_workspaces w LEFT JOIN credit_transactions t USING (business_id) GROUP BY w.business_id;
-- Business lines are distinct from the customer's phone in contact_phones.
CREATE TABLE business_lines (
  business_id text REFERENCES simulation_workspaces ON DELETE RESTRICT,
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
  business_id text REFERENCES simulation_workspaces ON DELETE RESTRICT,
  employee_id text NOT NULL, created_by text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  name varchar(50) NOT NULL CHECK (btrim(name)<>''), role varchar(90) NOT NULL,
  status text NOT NULL CHECK (status IN ('LIVE','PAUSED','ARCHIVED')),
  trigger_mode text NOT NULL CHECK (trigger_mode IN ('INSTANT','BULK','INBOUND')),
  is_taking_calls boolean NOT NULL DEFAULT false,
  primary_language text NOT NULL, secondary_languages text[] NOT NULL DEFAULT '{}',
  assigned_phone_number_id uuid, revision integer NOT NULL CHECK(revision>0),
  PRIMARY KEY (business_id,employee_id), UNIQUE (business_id,employee_id,trigger_mode),
  FOREIGN KEY (business_id,created_by) REFERENCES workspace_users ON DELETE RESTRICT,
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
  FOREIGN KEY (business_id,author_id) REFERENCES workspace_users ON DELETE RESTRICT,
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
  business_id text REFERENCES simulation_workspaces ON DELETE RESTRICT, campaign_id uuid,
  employee_id text NOT NULL, trigger_mode text NOT NULL DEFAULT 'BULK' CHECK(trigger_mode='BULK'),
  status text NOT NULL, calling_hours jsonb NOT NULL, max_retries integer NOT NULL CHECK(max_retries>=0),
  PRIMARY KEY (business_id,campaign_id),
  FOREIGN KEY (business_id,employee_id,trigger_mode)
    REFERENCES ai_employees(business_id,employee_id,trigger_mode) ON DELETE RESTRICT
);
CREATE INDEX campaigns_employee ON employee_campaigns(business_id,employee_id,status);
CREATE TABLE employee_leads (
  business_id text REFERENCES simulation_workspaces ON DELETE RESTRICT, lead_id text, campaign_id uuid,
  current_outcome text, is_hot boolean NOT NULL DEFAULT false,
  captured_data_json jsonb NOT NULL DEFAULT '{}', last_contacted_at timestamptz,
  PRIMARY KEY (business_id,lead_id),
  FOREIGN KEY (business_id,lead_id) REFERENCES enquiries(business_id,contact_id) ON DELETE RESTRICT,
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
