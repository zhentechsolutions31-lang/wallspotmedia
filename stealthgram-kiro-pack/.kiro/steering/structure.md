# Repository Structure

Recommended monorepo layout:

```text
/apps
  /web                 # Next.js UI and public API routes
/packages
  /shared              # shared schemas, types, constants
  /provider-core       # provider interface and safe orchestration
/prisma
  schema.prisma
/docs                  # product and engineering docs
/tests
  /e2e
  /integration
/infra                 # Docker, deployment templates
.kiro/steering
```

Keep UI components separate from API/provider logic. Keep provider adapters isolated and replaceable. Do not couple pages directly to a particular Instagram retrieval implementation.
