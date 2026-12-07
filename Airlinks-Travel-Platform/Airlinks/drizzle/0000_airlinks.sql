CREATE TABLE records (id TEXT PRIMARY KEY NOT NULL, kind TEXT NOT NULL, owner TEXT NOT NULL, body TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX kind_owner ON records(kind, owner);
