# Workflow: Database migrations

> Status: **Untested** (conceptual). Related: [database design prompt](../prompts/database-design.md), [deployment and rollback workflow](deployment-and-rollback.md).

## Purpose
Change a database schema or data without losing data or taking the app down, using steps that can be reviewed, rehearsed and reversed. AI can draft the migration. A human must own the decision to run it.

## Prerequisites
Migrations kept in version control; a recent backup that you have restored at least once; a staging copy with realistic data shape; knowledge of whether the app runs old and new code at the same time during deploy.

## Steps
1. **Describe the change and its risk**: which tables, how many rows, which queries, whether it locks tables.
2. **Prefer expand and contract.** First add new things (column, table, index) in a way old code ignores. Deploy code that works with both shapes. Backfill data. Switch reads. Only later remove the old thing.
3. **Ask the agent to draft** the migration, the backfill and the rollback. Require the exact SQL or migration code, and its explanation of locks and runtime.
4. **Review the SQL by hand.** Look for destructive statements, missing `WHERE`, default values on large tables, and index builds that block writes in your database.
5. **Rehearse on staging** with a copy of production-like data. Time it. Run the app's tests against it.
6. **Take a backup** and write down how to restore it.
7. **Run in production** at a quiet time, watching errors and database load. Stop if numbers move.
8. **Verify** row counts and a few real records. Remove old columns only after a full release cycle without problems.

## Human approval checkpoints
Reviewed migration and rollback plan · staging result · the production run itself · any step that deletes data or columns.

## Commands and examples
```bash
# Illustrative; your migration tool and database decide the real commands
npm run migrate:status
npm run migrate:up -- --dry-run     # if your tool supports it
```
```sql
-- Example shape of "expand": add a nullable column; old code ignores it
ALTER TABLE users ADD COLUMN display_name text;
```

## Expected artifacts
Migration files, backfill script, rollback script, staging run notes (timings), backup confirmation, post-run verification queries.

## Testing and validation
Apply the migration on a fresh database and on a staging copy. Roll it back and apply it again. Compare row counts and constraints before and after. Run the application's test suite against the new schema.

## Common failure modes
- Dropping or renaming a column in the same release that stops using it. *Fix:* expand and contract over several releases.
- Long locks on a big table. *Fix:* check your database's behaviour for the statement, batch the backfill.
- The agent writes a rollback that loses data. *Fix:* a rollback must be rehearsed. For destructive steps, the real rollback is the backup.
- Migration passes on tiny dev data and fails on production data. *Fix:* rehearse on production-like data.
- Backups that were never restored. *Fix:* test a restore before you depend on it.

## Recovery and rollback
Stop the migration at the first unexpected error. Use the rehearsed rollback script if the change is reversible. If data was lost or changed wrongly, restore from the backup and replay what is needed. Write down what happened and add a check for it.
