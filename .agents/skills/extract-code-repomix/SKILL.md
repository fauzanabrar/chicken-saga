---
name: extract-code-repomix
description: >-
  Use this skill when the user asks to extract, pack, bundle, archive, or export
  the repository codebase using Repomix into code-archive/ (for example, to
  upload to Gemini Web or another external LLM).
---

# Extract Code with Repomix

Pack the repository into a single AI-friendly archive inside `code-archive/` (gitignored) using Repomix.

## Prerequisites & Safety

- Ensure `code-archive/` remains listed in `.gitignore` so generated snapshots are never committed.
- Repomix respects `.gitignore` and runs its built-in secretlint check automatically; never pass `--no-security-check` or `--no-gitignore`.

## Procedure

1. Run the extraction script from the workspace root (defaults to Markdown `.md` with `--parsable-style`, excluding `pnpm-lock.yaml`, `.agents/**`, and `code-archive/**` for maximum compatibility with Gemini Web file uploads):

   ```powershell
   powershell -ExecutionPolicy Bypass -File .agents/skills/extract-code-repomix/scripts/extract.ps1
   ```

   See [extract.ps1](./scripts/extract.ps1) for optional flags:
   - `-Style markdown | xml | plain` (default: `markdown` -> `code-archive/chicken-saga-codebase.md`; `xml` -> `.xml`; `plain` -> `.txt`)
   - `-Timestamp` to save a dated file (`chicken-saga-YYYYMMDD-HHmmss.<ext>`) instead of overwriting `chicken-saga-codebase.<ext>`
   - `-IncludeDiffs` to append staged/unstaged `git diff`
   - `-IncludeLogs` to append recent commit history
   - `-Compress` to keep only structural signatures via Tree-sitter
   - `-IncludeLockfile` to include `pnpm-lock.yaml`

   *(Cross-platform fallback if not using PowerShell:)*

   ```bash
   npx --yes repomix . --style markdown --parsable-style --ignore "code-archive/**,.agents/**,pnpm-lock.yaml" -o code-archive/chicken-saga-codebase.md
   ```

2. Validate the generated archive before reporting back:
   - Confirm the output file exists in `code-archive/` and is non-empty.
   - Check Repomix's printed summary (total files, token count, and that no security issues blocked packing).
   - Run `git status -s` to confirm `code-archive/` is still ignored by Git.

3. Share the exact generated file path and summary (file count, token count, file size) with the user.
