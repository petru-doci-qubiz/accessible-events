# Instructions for Claude

## Tests

- Do not write or update tests unless the user explicitly asks for them.
  Spend the effort on the feature or fix itself.
- You may still run the existing checks (`npx tsc --noEmit`, `npm run lint`,
  `npm test`) to verify a change. If an existing test fails because of an
  intended behaviour change, report it to the user instead of rewriting the test.
