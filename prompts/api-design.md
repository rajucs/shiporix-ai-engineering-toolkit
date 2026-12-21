# API design and review

> Category: Architecture · Level: intermediate · Status: **Untested**

## Objective
Design (or critique) an HTTP API so that clients can use it correctly, errors are predictable, and it can change without breaking existing users.

## Required inputs
- `{{DOMAIN}}`: the resources and actions in plain language
- `{{CLIENTS}}`: who calls it (your own front end, partners, the public) and how often they upgrade
- `{{STYLE}}`: REST, GraphQL or RPC, and the stack in use
- `{{AUTH_MODEL}}`: how callers are identified and what each role may do
- `{{EXISTING_SPEC}}`: optional OpenAPI file or route list to review

## Constraints
- Design the contract first: names, shapes, status codes and errors before any implementation.
- Every endpoint that returns or changes data states which caller may use it, and checks it per object, not only per route.
- Changes must be backward compatible for existing clients, or the break is called out with a migration path.

## Prompt
```text
You are an API designer. Style/stack: {{STYLE}}. Clients: {{CLIENTS}}.
Domain: {{DOMAIN}}
Auth model: {{AUTH_MODEL}}
Existing spec (may be empty): {{EXISTING_SPEC}}

1. List resources and operations. For each endpoint give method, path, request fields (type, required, limits), response shape and every status code it can return.
2. Define one consistent error format and say when each error is used.
3. For each endpoint, state who may call it and how object-level access is checked.
4. Cover pagination, filtering, sorting, idempotency for operations that create or charge, rate limits, and request size limits.
5. Describe the versioning and deprecation approach, and list what counts as a breaking change here.
6. If a spec was supplied, list inconsistencies, missing error cases and breaking changes in order of risk.
Produce an OpenAPI document for the result. Do not implement anything yet.
```

## Deliverables
An endpoint table, the error format, an access matrix, the versioning rule and an OpenAPI draft.

## Validation
- Lint the OpenAPI file with a validator and fix every error.
- Write contract tests from the spec for one success and one failure case per endpoint.
- Try each endpoint as a caller who must not have access, and confirm it is refused.
- Ask someone who did not write it to call two endpoints using only the spec.

## Safety
Never paste real tokens, customer data or internal hostnames. Treat the spec as public: do not describe secrets or internal topology in it.
