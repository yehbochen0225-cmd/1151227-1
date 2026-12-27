CREATE TABLE IF NOT EXISTS venue_state (
 id INTEGER PRIMARY KEY CHECK (id=1),
 version INTEGER NOT NULL DEFAULT 1,
 payload TEXT NOT NULL CHECK (json_valid(payload)),
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE VIEW IF NOT EXISTS venue_branch_records AS
 SELECT CAST(b.key AS INTEGER) AS branch_id, c.key AS collection, e.key AS row_index, e.value AS record
 FROM venue_state s, json_each(s.payload,'$.branches') b, json_each(b.value) c, json_each(c.value) e
 WHERE s.id=1 AND c.key IN ('staff','rooms','assets','bookings','tips','payments','maintenance','support','refunds','risk','audit-logs','expenses','shifts');
--> statement-breakpoint
CREATE VIEW IF NOT EXISTS venue_global_records AS
 SELECT c.key AS collection, e.key AS row_index, e.value AS record
 FROM venue_state s, json_each(s.payload,'$.next') c, json_each(c.value) e WHERE s.id=1;
--> statement-breakpoint
CREATE VIEW IF NOT EXISTS venue_state_events AS
 SELECT json_extract(e.value,'$.id') AS event_id, json_extract(e.value,'$.type') AS event_type, json_extract(e.value,'$.target_id') AS target_id, json_extract(e.value,'$.actor_id') AS actor_id, json_extract(e.value,'$.from') AS from_status, json_extract(e.value,'$.to') AS to_status, json_extract(e.value,'$.at') AS event_time, e.value AS record
 FROM venue_state s, json_each(s.payload,'$.next.events') e WHERE s.id=1;
