# Agents

No agents yet.

```
agents/
  shared/          provider interface, providers, shared types
  <name>/
    README.md        purpose, inputs, outputs, how to run
    instructions.md  prompt and rules
    tools.ts         tools it can call
    skills/          reusable capabilities
    run.ts           execution logic
    run.test.ts      tests
```

Create a file or folder only when the agent needs it. Design rules are in `../.ai/ARCHITECTURE.md`.
