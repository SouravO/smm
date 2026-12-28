# Agents

`analyst/` reviews one business's Meta results. `researcher/` compares a business with competitors it names. `reviewer/` checks a creative before it is posted. `planner/` drafts the next week. The provider interface, the providers and the selector are in `shared/`.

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
