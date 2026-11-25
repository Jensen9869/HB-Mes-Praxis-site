-- BM TeamHub: add the five organizational categories to the database.
-- Safe to run more than once: rows whose slug already exists are skipped.
-- Run from the backend folder:
--   npx wrangler d1 execute teamhub-production --remote --file=seed-categories.sql
INSERT OR IGNORE INTO categories (name, slug, tagline, description, is_public, display_order, created_at, updated_at) VALUES
('BM Associates', 'associates', 'Active Technical & Strategic Contributors', 'Active contributors, developers, designers, and specialists executing core operations across BirthdayMessaging.', 1, 1, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
('BM Alumni', 'alumni', 'Honored Former Contributors & Builders', 'Honored past members whose engineering, leadership, and vision contributed to the foundational milestones of BirthdayMessaging.', 1, 2, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
('BM Partners', 'partners', 'Strategic Alliances & Enterprise Collaborators', 'Key organizational collaborators, strategic alliances, and enterprise partners advancing collective capabilities.', 1, 3, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
('BM Founders', 'founders', 'Pioneering Creators & Visionaries', 'The early creators and visionary leaders who established BirthdayMessaging and set our organizational standards.', 1, 4, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
('BM Employees', 'employees', 'Internal Employee Registry', 'Provisioned internal category for future employee record migration.', 0, 5, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));
