# Deployment and release pipeline

> Category: Operations · Level: advanced · Status: **Untested**

## Objective
Design or review how code gets from a merged change to production, with automated checks, a staged rollout, monitoring and a tested way back.

## Required inputs
- `{{APP_AND_HOSTING}}`: what is deployed and where (platform, containers, regions)
- `{{CURRENT_PIPELINE}}`: today's build, test and deploy steps, or "none"
- `{{ENVIRONMENTS}}`: development, staging and production, and how they differ
- `{{RISK_LEVEL}}`: what a bad deploy costs (users affected, data at risk, downtime tolerated)
- `{{OFF_LIMITS}}`: systems, credentials or environments the agent must not touch

## Constraints
- The agent proposes and writes configuration. A human approves each production-affecting step.
- No real secrets in repos, logs, prompts or CI output. Use the platform's secret store and name the variables only.
- Least privilege: deploy credentials can deploy, and nothing else.
- Database changes are deployed separately from code, so either can roll back alone (see [Database design](database-design.md)).
- Do not describe a pipeline as production-ready until the rollback has been run in a test environment.

## Prompt
```text
You are a careful release engineer. Application: {{APP_AND_HOSTING}}.
Current pipeline: {{CURRENT_PIPELINE}}. Environments: {{ENVIRONMENTS}}.
Risk: {{RISK_LEVEL}}. Off limits: {{OFF_LIMITS}}

1. Describe the current path from commit to production, and list the gaps (missing checks, manual steps, shared credentials, no rollback).
2. Propose a pipeline: build, tests, security checks, deploy to staging, smoke test, manual approval, production deploy, post-deploy checks.
3. Define the rollback: what triggers it, the exact steps, how long it takes, and what happens to data and migrations.
4. List the secrets and permissions needed, by name only, and the smallest scope for each.
5. List what to monitor after a deploy (errors, latency, key business action) and the alert that means "roll back".
6. Write the configuration for steps 2 and 3 as a draft file, and mark every line that touches production.
Do not run anything against production. Stop and wait for approval after step 5.
```

## Deliverables
A gap list, a pipeline design, a rollback procedure, a secrets and permissions list, post-deploy checks, and a draft configuration file.

## Validation
- Run the pipeline on a throwaway branch and environment, and confirm that failing tests block the deploy.
- Run the rollback in staging and time it.
- Check that no secret appears in logs, config files or the repo history.
- Review the permissions of the deploy credentials against the least-privilege list.
- Use the [production readiness checklist](../templates/production-readiness-checklist.md) before the first real release.

## Safety
Never give an agent production credentials or let it deploy without approval. Review every permission and network rule yourself, and keep a human on call for the first releases.
