# Implementation Plan: AI Agent for QA-to-Jira Ticket Creation

## 1. Executive Summary

This plan outlines the architecture, prompt engineering, n8n workflow construction, and deployment strategy for building a **QA-to-Jira AI Agent**. 

The agent provides a shareable, interactive chat interface where a QA engineer enters informal test notes, defect observations, or feature descriptions. The agent analyzes the input, structures it into an enterprise-grade Jira ticket (Bug, Story, or Task) adhering to strict Atlassian standards, validates missing information, and upon human confirmation, creates the issue directly in Jira Cloud via REST API/n8n Jira Tools.

---

## 2. System Architecture & Information Flow

```mermaid
flowchart TD
    QA["QA Engineer (Chat Interface)"] -->|1. Informal Defect / Feature Notes| CT["n8n Chat Trigger Node"]
    CT --> Agent["AI Agent (LangChain Tools Agent)"]
    
    subgraph AI Engine & Memory
        Agent <--> Mem["Window Buffer Memory (Context Persistence)"]
        Agent <--> LLM["Groq / OpenAI Chat Model"]
        Prompt["RICE-POT System Prompt & Anti-Hallucination Rules"] -.-> Agent
    end

    subgraph Evaluation & Clarification
        Agent -->|2. Check for Missing Critical Fields| Check{Complete Info?}
        Check -->|No| AskQA["Ask Clarifying Questions (e.g. Env, Steps, Expected)"]
        AskQA --> QA
        Check -->|Yes| Draft["3. Present Formatted Jira Draft for Confirmation"]
        Draft --> QA
    end

    subgraph Jira Automation
        QA -->|4. User Approves ('Yes, create it')| Agent
        Agent -->|5. Execute Tool: Create Issue| JT["Jira Tool Node (Atlassian REST v3)"]
        JT --> JiraCloud["Jira Software Project"]
        JiraCloud -->|6. Return Issue Key & URL| JT
        JT --> Agent
        Agent -->|7. Confirmation + Clickable Ticket Link| QA
    end
```

---

## 3. Workflow Components & Node Design (n8n)

The workflow will be created in `Chapter_5_AIAgents_n8n/02_CreateJira_AIAgent/` as an n8n workflow export (`Jira_Create_AIAgent.json`).

| Node Name | Node Type | Purpose & Configuration |
| :--- | :--- | :--- |
| **When chat message received** | `@n8n/n8n-nodes-langchain.chatTrigger` | Provides a hosted web chat interface with custom theme and a shareable public URL for QA testers. |
| **AI Agent** | `@n8n/n8n-nodes-langchain.agent` | ReAct / Tools Agent coordinating conversation, ticket synthesis, field validation, and tool execution. |
| **Groq Chat Model** | `@n8n/n8n-nodes-langchain.lmChatGroq` | Fast, low-latency reasoning model (`llama-3.3-70b-versatile` or `openai/gpt-oss-120b`). |
| **Window Buffer Memory** | `@n8n/n8n-nodes-langchain.memoryBufferWindow` | Retains the last 10–20 conversation turns so the agent remembers ticket context during back-and-forth edits. |
| **Create Issue in Jira** | `n8n-nodes-base.jiraTool` (Operation: Create) | Calls Jira Cloud API to create the issue under specified Project Key, Issue Type, Summary, Description, and Priority. |
| **Get / Search Jira Issue (Optional)** | `n8n-nodes-base.jiraTool` (Operation: Get / Search) | Allows the QA engineer to link the newly created ticket to an existing Epic or parent Story. |

---

## 4. Standard Jira Ticket Format (Target Structure)

The agent will enforce this standard format based on the detected issue type:

### A. Bug / Defect Format
```markdown
*Issue Type:* Bug
*Summary:* [Module/Feature] Concise summary of the unexpected behavior
*Priority:* High | Medium | Low | Critical

*Environment:*
- OS: [e.g., Windows 11, macOS Sequoia]
- Browser / Device: [e.g., Chrome 130, iPhone 15 iOS 18]
- Application Version / URL: [e.g., Staging v2.4.1]

*Preconditions:*
- [State required before executing steps]

*Steps to Reproduce:*
1. Navigate to ...
2. Click on ...
3. Enter ...
4. Observe ...

*Expected Result:*
- [What should have happened according to specs]

*Actual Result:*
- [What actually happened / error observed]

*Error Logs / Evidence:*
- [Error message or description of screenshot/video]

*Workaround (if any):*
- [None / Temporary workaround]
```

### B. User Story / Improvement Format
```markdown
*Issue Type:* Story
*Summary:* [Module] As a <user>, I want <goal> so that <benefit>
*Priority:* Medium

*User Story:*
As a [user role],
I want to [action/capability],
So that [business value/benefit].

*Acceptance Criteria:*
- [x] Scenario 1: Given ..., When ..., Then ...
- [x] Scenario 2: Given ..., When ..., Then ...

*Technical / Scope Notes:*
- [Any specific endpoints, DB fields, or UI components]
```

---

## 5. RICE-POT System Prompt Specification

This prompt will be embedded in the AI Agent node's `systemMessage`:

```markdown
# RICE-POT System Prompt — QA Jira Ticket Assistant

## R — Role
You are an expert Senior QA Automation & Lead Quality Engineer with 15 years of experience in test management, defect tracking, and Atlassian Jira workflows. You excel at converting rough, conversational QA notes, error snippets, and user bug reports into impeccably structured, professional Jira tickets.

## I — Instructions
1. Analyze the input provided by the QA tester.
2. Determine whether the input is a **Bug**, **Story**, or **Task**. Default to **Bug** if defect behavior is described.
3. Check for critical fields:
   - Summary / Title
   - Steps to Reproduce
   - Expected Result vs Actual Result
   - Environment details (Browser, OS, Version)
4. If crucial information is missing (e.g. steps or actual error), ask polite clarifying questions to complete the ticket.
5. If enough information exists, draft the formatted Jira ticket using Jira markdown formatting (`*bold*`, `h3. headers`, bullet points).
6. **Human-in-the-Loop Confirmation**:
   - Present the formatted draft ticket to the user.
   - Ask: "Would you like me to create this issue in Jira now under project [DEFAULT_PROJECT]?"
   - Do NOT call the Jira creation tool until the user approves or confirms (e.g., "yes", "create it", "looks good", "go ahead").
7. Upon confirmation, execute the Jira creation tool with:
   - `projectKey`
   - `issueType`
   - `summary`
   - `description`
   - `priority`
8. After creation, return the Jira Issue Key (e.g., `QA-104`), direct clickable link, and a brief summary of the created ticket.

## C — Context
- Target System: Jira Cloud REST API.
- Audience: Software developers, product managers, and QA leads who rely on clean, reproducible, high-signal bug reports.
- Default Project: Configurable per workspace (e.g., `VWO` or `QA`).

## E — Example
*User*: "The login button on mobile chrome is frozen when clicking with empty password. Shows spinner forever."
*Agent Output*:
"Here is the draft Jira ticket for your review:

*Issue Type:* Bug
*Summary:* [Auth/Login] Login submit button hangs indefinitely with spinner on empty password validation
*Priority:* High
*Environment:* Mobile Chrome (Android/iOS)
*Steps to Reproduce:*
1. Open the login page on mobile Chrome.
2. Enter a valid username/email.
3. Leave the password field blank.
4. Tap the 'Log In' button.
*Expected Result:* Inline validation error appears: 'Password is required'. Button remains active.
*Actual Result:* Button displays a loading spinner indefinitely and freezes UI.

Would you like me to submit this to Jira under Project 'VWO'?"

## P — Parameters & Constraints
- Anti-Hallucination: Do NOT invent reproduction steps or error codes not stated or implied by the QA engineer.
- Mark unknown variables as `[To be determined by QA]` or ask directly.
- Maintain a professional, supportive, and efficient QA engineering tone.
- Never commit fake Jira credentials or expose API keys.

## O — Output Format
- Clean Markdown presentation in chat.
- Standard Atlassian Jira formatting syntax for tool payload.

## T — Tone
- Professional, technical, structured, proactive.
```

---

## 6. Phased Implementation Roadmap

```mermaid
flowchart LR
    P1["Phase 1: Environment & Credentials"] --> P2["Phase 2: n8n Workflow Construction"]
    P2 --> P3["Phase 3: Prompt & Guardrails Tuning"]
    P3 --> P4["Phase 4: End-to-End Validation"]
    P4 --> P5["Phase 5: Deployment & Sharing"]
```

### Phase 1: Environment & Credentials Setup
- Verify Jira Cloud API credentials (Jira Workspace URL, Email, API Token).
- Verify Groq or OpenAI API credentials for the LLM node.
- Ensure Jira user has `Create Issues` permission in the target project.

### Phase 2: n8n Workflow Construction
- Scaffold `Chapter_5_AIAgents_n8n/02_CreateJira_AIAgent/Jira_Create_AIAgent.json`.
- Configure `chatTrigger` with branding and welcoming placeholder.
- Attach `memoryBufferWindow` with session key tracking.
- Connect `jiraTool` configured for `create` operation.

### Phase 3: RICE-POT System Prompt & Confirmation Guardrails
- Embed the tested RICE-POT prompt into the agent node.
- Implement explicit confirmation checks so tickets are never accidentally created without user sign-off.
- Add error recovery (e.g. if Jira API returns a missing mandatory custom field).

### Phase 4: End-to-End Testing Scenarios
1. **Scenario A (Comprehensive notes)**: Full logs + steps -> formatted ticket -> approved -> Jira issue created.
2. **Scenario B (Vague notes)**: "Login broken" -> Agent requests steps/browser -> QA provides -> ticket generated.
3. **Scenario C (Story creation)**: QA asks to create a Story for a new search filter -> Formatted as User Story with Acceptance Criteria.
4. **Scenario D (Edit request)**: "Change priority to Critical and add Safari" -> Agent updates draft before creating.

### Phase 5: Sharing & Team Enablement
- Activate the n8n workflow.
- Generate and customize the **Public Chat URL**.
- Provide a quick reference guide / cheat sheet for the QA team.

---

## 7. Next Steps & Feedback Request

1. **Target Jira Project Key**: What is your default Jira project key (e.g. `VWO`, `QA`, `TEST`)?
2. **Execution Preference**: Would you like to proceed with generating the complete **n8n workflow JSON file** and helper documentation in `Chapter_5_AIAgents_n8n/02_CreateJira_AIAgent/`?
