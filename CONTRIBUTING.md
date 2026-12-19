# Contributing to AI Bridge

Thank you for taking an interest in AI Bridge. The project is under active development, and thoughtful feedback is welcome.

## Before contributing

1. Check existing issues to avoid duplicating work.
2. For a substantial change, open an issue first to discuss the approach.
3. Keep changes focused and explain the problem they solve.
4. Do not include API keys, tokens, passwords, private data, local databases or other secrets.

## Reporting bugs

Include:
- A clear title and description.
- Steps to reproduce the issue.
- Expected and actual behaviour.
- Operating system and Node.js version.
- Relevant logs with secrets and personal information removed.

## Suggesting features

Explain the use case, expected behaviour and any privacy or security implications. AI Bridge should ask before sending project data to external AI providers.

## Pull requests

- Use a descriptive branch name.
- Keep the pull request focused.
- Explain what changed and how it was tested.
- Run the available checks before submitting:
  ```powershell
  npm.cmd run typecheck
  npm.cmd run build
  ```
- Do not claim tests passed unless you ran them.

## Development principles

- Prefer clear, maintainable TypeScript.
- Preserve existing user data and backwards compatibility where practical.
- Avoid destructive actions without explicit user approval.
- Never expose credentials in logs, UI messages or committed files.
- Security testing must be limited to systems and projects the tester owns or is authorised to assess.
