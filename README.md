# AI Bridge

**AI Bridge** is a desktop application in development that aims to make it easier to continue software projects across different AI assistants, such as ChatGPT, Claude and Gemini.

Instead of losing important decisions and progress when changing assistants, AI Bridge is designed to keep project context, notes and history in one place and prepare that context for another assistant.

> **Project status:** early development. The project has working prototypes of project management, shared project memory, context export and a unified AI chat. Demo Mode has been tested. Live API authentication still needs validation with valid provider credentials. Features described as planned are not yet available.

## Goals

- Keep project goals, technologies, decisions, progress and pending tasks together.
- Help transfer useful context between AI assistants.
- Analyse a selected project folder's structure.
- Export project context as Markdown.
- Offer a unified chat interface for supported AI providers.
- Store provider credentials using the operating system's secure storage facilities.
- Eventually support defensive code reviews and security checks for projects the user owns or is authorised to test.

## Current development status

| Area | Status |
| --- | --- |
| Desktop interface and navigation | Prototype implemented |
| Project management | Implemented in prototype |
| Project folder structure scan | Implemented in prototype |
| Shared project memory | Implemented in prototype |
| Markdown context export | Implemented in prototype |
| Unified AI chat | Implemented in prototype |
| Demo Mode | Tested |
| Live provider authentication | Not yet validated with valid credentials |
| Defensive security review workspace | Planned |
| Automated changes to user projects | Not a goal without explicit approval |

The status above describes the development work to date; it is not a guarantee that every feature is production-ready.

## Technology

- Electron
- React
- TypeScript
- Vite
- Node.js
- SQLite
- Lucide React

## Repository contents

This repository is being prepared for a public community release. The source code and complete runnable project must be uploaded from the maintained local project directory before the installation commands below will work. Until then, this repository contains project documentation and licensing information.

## Setup (once the source code is published)

Requirements: a supported Node.js version and npm.

```powershell
git clone https://github.com/Ded-SEC2014/AI-Bridge.git
cd AI-Bridge
npm.cmd install
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

If PowerShell blocks the npm script, use `npm.cmd` as shown above.

## Security and privacy

- Never commit API keys, passwords, access tokens, private keys, or personal data.
- Keep local environment files and databases out of Git.
- AI provider API usage may incur separate charges and is not included in a ChatGPT, Claude or Gemini subscription.
- Do not send project files or context to an external provider unless you understand and approve what is being shared.
- Only use security-analysis features on projects you own or are authorised to assess.

See [SECURITY.md](SECURITY.md) for responsible vulnerability reporting.

## Contributing

Feedback, bug reports and suggestions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request.

## Roadmap

- [ ] Publish and verify the complete source tree.
- [ ] Improve provider connection tests and error messages.
- [ ] Make Demo and Live modes clearly distinguishable.
- [ ] Improve documentation and onboarding.
- [ ] Explore defensive security-analysis workflows with user approval.

## License

This project is distributed under the MIT License. See [LICENSE](LICENSE).
