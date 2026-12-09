We are closing this thread to start a fresh session for performance reasons. Generate a dense, structured Markdown handoff document (`agents/CONTEXT.md`) that gives a new AI instance complete context on our project without needing this chat history. 

Include these exact sections:
1. **Project Overview & Purpose:** Core goals, target architecture, and deployment setup.
2. **Tech Stack & Key data schemas:** Languages, frameworks, and key YAML schema structures for re-usable data pages/components.
3. **Key Architectural Decisions & Reasoning:** Specific design choices we made, edge cases we solved, and *why* we chose them (so we don't accidentally revert them).
4. **Strict Constraints & Preferences:** Styling rules, coding patterns, things to avoid, and formatting conventions.
5. **Current State & Next Steps:** What is currently working, any active bugs or refactors in progress, and the exact next task.

Be thorough with technical specifics, exact filenames, and schema fields, and omit conversational filler. Please don't include info about previously made decisions or things we moved away from. Just reflect our current state.

---

Then, generate a second structured Markdown handoff document (`agents/PROJECT_STRUCTURE.md`) with one section.

1. **Directory Structure:** Full directory structure with exact file paths and naming conventions.