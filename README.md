# Telecom Portal

A simple Angular microfrontend workspace built with Native Federation.

<p align="center">
  <img
    src="https://github.com/user-attachments/assets/67473aca-0d0e-4798-9a45-8dfc941687a3"
    alt="Telecom Portal Dashboard"
    width="100%"
  />
</p>


<p align="center">
  <img
    src="https://github.com/user-attachments/assets/9e6febf7-2ffd-4307-aaf3-44944c7064d7"
    alt="Telecom Portal Dashboard"
    width="100%"
  />
</p>

<p align="center">
  <img
    src="https://github.com/user-attachments/assets/d2c3924f-2f9a-4160-a73c-c72b70a07be4"
    alt="Telecom Portal Dashboard"
    width="100%"
  />
</p>

<p align="center">
  <img
    src="https://github.com/user-attachments/assets/c255c552-5b00-4908-9360-ba4ea4b00ed3"
    alt="Telecom Portal Dashboard"
    width="100%"
  />
</p>

<p align="center">
  <img
    src="https://github.com/user-attachments/assets/69d83d7a-e2ef-4d16-ae8a-d961c7dc3213"
    alt="Telecom Portal Dashboard"
    width="100%"
  />
</p>


## Quick overview

This workspace follows a host-and-remotes model:
- The Shell is the entry app users open first.
- The Shell loads remote apps (Pricing, Dashboard, Billing, Settings) by route.
- Shared libraries keep common logic in one place (auth and cross-MFE events).
- An in-memory Signal store handles authentication and session data.

At runtime, the typical flow is:
1. User opens Shell.
2. Shell routes to a page (for example, pricing).
3. The related remote is loaded.
4. Remote performs business actions and updates state data.
5. Remote sends event messages (when needed) through libs/broadcast.
6. Shell reacts to events and updates global UI state (for example, notifications).

This keeps domain logic inside remotes, while Shell focuses on composition and global experience.

## Quick navigation

- [Architecture](#architecture)
- [Workspace structure](#workspace-structure)
- [Responsibilities](#responsibilities)
- [MFE communication](#mfe-communication)
- [Routing](#routing)
- [Architecture rules](#architecture-rules)
- [Tech stack](#tech-stack)

## Architecture

```mermaid
flowchart TB
  B[Browser] --> S[Shell]

  subgraph REMOTES[Remotes]
    R1[Pricing]
    R2[Dashboard]
    R3[Billing]
    R4[Settings]
  end

  subgraph LIBS[Shared Libraries]
    L1[libs/auth]
    L2[libs/broadcast]
  end

  DB[(In-Memory Store)]

  S --> R1
  S --> R2
  S --> R3
  S --> R4

  S --> L1
  S --> L2
  R1 --> L1
  R1 --> L2
  R4 --> L1

  L1 --> DB
```

## Workspace structure

```text
apps/
  shell/
  pricing/
  dashboard/
  billing/
  settings/

libs/
  auth/
  broadcast/
```

## Responsibilities

| Layer | Purpose |
|---|---|
| Shell | Host app: layout, navigation, top-level routes, remote loading |
| Remotes | Business domain pages and feature logic |
| libs/auth | Shared auth/session logic and mock data store |
| libs/broadcast | Shared cross-MFE event communication |
| In-Memory Store | Auth simulation and session state data |

## MFE communication

```mermaid
sequenceDiagram
  participant U as User
  participant P as Pricing Remote
  participant DB as In-Memory Store
  participant BC as BroadcastChannel
  participant S as Shell

  U->>P: Change plan
  P->>DB: Update subscription
  DB-->>P: Success
  P->>BC: PLAN_CHANGED
  BC->>S: PLAN_CHANGED
  S->>S: Update notification state
```

Rule: send broadcast events only after state update success.

## Routing

```mermaid
flowchart LR
  D[/dashboard/] --> RD[Dashboard Remote]
  P[/pricing/] --> RP[Pricing Remote]
  B[/billing/] --> RB[Billing Remote]
  S[/settings/] --> RS[Settings Remote]
```

The shell maps route paths to remotes.

## Architecture rules

- Shell composes; remotes implement domain features
- Keep shared libraries focused and reusable
- Shared in-memory store is the source of truth
- BroadcastChannel is for events, not persistence

In short: write domain code in remotes, put reusable logic in libs, and keep Shell focused on orchestration.

## Tech stack

- Angular v22
- Native Federation
- Angular Signals (In-Memory Store)
- Tailwind CSS
- BroadcastChannel
