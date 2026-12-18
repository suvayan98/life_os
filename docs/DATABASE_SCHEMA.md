# LifeOS — Database Schema

All tables use **UUID** primary keys, timezone-aware `created_at` / `updated_at` timestamps, foreign key constraints with appropriate cascade rules, and composite indexes on `(user_id, ...)` for fast tenant-scoped queries.

## Entity Tables

| Table | Purpose | Key Columns |
|---|---|---|
| `users` | Account identity & auth | `id`, `email` (unique), `hashed_password`, `full_name`, `avatar_url`, `is_active`, `is_verified` |
| `user_preferences` | UI, timezone, AI consent | `id`, `user_id` (unique FK), `theme`, `timezone`, `currency`, `ai_training_consent`, `week_starts_on` |
| `tasks` | Actionable items & planner | `id`, `user_id` (FK), `title`, `description`, `status`, `priority`, `category`, `due_date`, `scheduled_start`, `scheduled_end`, `recurrence_rule` |
| `events` | Calendar events & meetings | `id`, `user_id` (FK), `title`, `description`, `location`, `start_time`, `end_time`, `all_day`, `source` (`manual`, `snapplan`, `gmail`), `external_event_id`, `confidence` |
| `reminders` | Timed alerts | `id`, `user_id` (FK), `title`, `remind_at`, `related_type`, `related_id`, `is_completed`, `channel` |
| `habits` | Daily & weekly habits | `id`, `user_id` (FK), `name`, `description`, `frequency`, `target_count`, `color`, `streak_current`, `streak_best`, `archived` |
| `habit_logs` | Daily completion entries | `id`, `user_id` (FK), `habit_id` (FK), `log_date`, `completed`, `value`, unique `(habit_id, log_date)` |
| `transactions` | Income & expense ledger | `id`, `user_id` (FK), `type` (`income`/`expense`), `amount`, `currency`, `category`, `merchant`, `description`, `occurred_on`, `account_name` |
| `budgets` | Monthly category budgets | `id`, `user_id` (FK), `category`, `month` (`YYYY-MM`), `limit_amount`, unique `(user_id, category, month)` |
| `savings_goals` | Target savings trackers | `id`, `user_id` (FK), `name`, `target_amount`, `current_amount`, `target_date`, `category` |
| `documents` | Uploaded file metadata | `id`, `user_id` (FK), `title`, `filename`, `mime_type`, `size_bytes`, `storage_key`, `folder`, `tags` (JSON), `ai_summary`, `expiry_date` |
| `notes` | Markdown knowledge space | `id`, `user_id` (FK), `title`, `content_md`, `folder`, `tags` (JSON), `linked_note_ids` (JSON), `is_pinned` |
| `email_connections` | Encrypted OAuth tokens | `id`, `user_id` (FK), `provider` (`gmail`), `email_address`, `encrypted_access_token`, `encrypted_refresh_token`, `token_expires_at`, `approval_mode` (`manual`/`auto`), `last_synced_at`, `status` |
| `ai_conversations` | LifeAI chat sessions | `id`, `user_id` (FK), `title`, `created_at`, `updated_at` |
| `ai_messages` | Messages & attachments | `id`, `user_id` (FK), `conversation_id` (FK), `role`, `content`, `attachments` (JSON), `tool_calls` (JSON) |
| `notification_preferences` | Delivery controls | `id`, `user_id` (unique FK), `email_enabled`, `push_enabled`, `task_reminders`, `event_reminders`, `budget_alerts`, `weekly_digest` |
| `audit_logs` | Security audit trail | `id`, `user_id` (FK, nullable), `action`, `resource_type`, `resource_id`, `ip_address`, `metadata` (JSON) |
| `extracted_email_events` | Smart Inbox review queue | `id`, `user_id` (FK), `email_connection_id` (FK), `email_subject`, `sender`, `received_at`, `title`, `start_time`, `end_time`, `location`, `category`, `confidence`, `status` (`pending`/`approved`/`rejected`) |

## Vector Search Readiness (pgvector)

When `pgvector` is enabled on PostgreSQL, `documents` and `notes` can store an optional `embedding vector(1536)` column indexed with HNSW (`vector_cosine_ops`) for semantic retrieval by LifeAI.
