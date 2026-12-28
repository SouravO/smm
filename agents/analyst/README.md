# Analyst

Reviews one business's Meta snapshot: what works, problems, next actions and what is missing.

- **Input:** business name, a snapshot from `shared/meta.ts`, and a provider.
- **Output:** validated JSON (`Analysis` in `run.ts`). Every finding carries evidence.
- **Limits:** no tools, so it cannot change anything. It reads captions and figures, not images.
- **Run:** the Analyse button on a business's Overview. Tests: `npm test`.
