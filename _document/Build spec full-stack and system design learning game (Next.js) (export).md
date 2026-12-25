# Build spec: full-stack and system design learning game (Next.js)

Instructions for a coding agent

## 1. Goal

Build a browser game where students learn full-stack development and system design by assembling a system on a canvas. AI can write much of the code, so the game teaches what each part does, how the parts connect and why one choice is better than another. Code is available on demand and is never required to progress.

The player is a student who knows basic programming. The interface is in simple English.

## 2. Core game loop

1. The student sees a blank canvas with the question **What do you want to learn?** and three cards: Backend, Frontend, Database.
2. The system asks for a tech stack for that track.
3. A mission panel gives one instruction, such as “Drag the Backend server onto the canvas”.
4. The student acts: drags a block, picks an option or connects two blocks.
5. A correct action makes something appear or change on the canvas, with a short explanation of why.
6. A wrong action shows what would go wrong in a real system, then lets the student retry.
7. Any block on the canvas can be clicked to see **View code**, with simple code in the chosen stack.
8. At the end of a level, **Run request** animates a request travelling through the system the student built.

## 3. Tech stack

- Next.js (latest stable, App Router) with TypeScript in strict mode
- Tailwind CSS for styling
- @xyflow/react (React Flow) for the canvas
- Zustand for game state
- Zod to validate level files
- Shiki for code highlighting
- Vitest for logic tests and Playwright for one full playthrough

Version 1 has no server database and no login for players. Progress is saved in localStorage. Student code is never executed.

## 4. Screens and layout

| Route | Content |
| --- | --- |
| `/` | Blank canvas, track question, stack picker |
| `/play/[track]/[levelId]` | The game |
| `/progress` | Completed levels, score and concepts learned |

The game screen has four areas:

- **Left:** block palette, showing only the blocks unlocked in this level.
- **Centre:** canvas.
- **Right:** mission panel with the current instruction, options, hint button and feedback.
- **Drawer:** code viewer that opens when a block is clicked, with a plain explanation of each part.

Dragging must also work on touch screens. Offer “tap a block, then tap the canvas” as an alternative, which also helps keyboard users.

## 5. Stack choices

| Track | Version 1 | Later |
| --- | --- | --- |
| Backend | Node.js with Express | Python FastAPI, Java Spring Boot |
| Frontend | React | Vue, Angular |
| Database | PostgreSQL | MongoDB, MySQL |

Show later stacks as “Coming soon”. The stack changes only the code shown and block labels, not the level logic.

## 6. Levels are data, not code

Every level is a JSON file, so new lessons can be added without changing the game engine. Validate each file with Zod when it loads.

```ts
type Step =
  | { type: "place"; block: BlockKind }
  | { type: "choice"; question: string; options: Option[] }
  | { type: "connect"; from: BlockKind; to: BlockKind };

type StepBase = {
  id: string;
  instruction: string;
  hint: string;
  success: string;          // why this is right
  adds?: CanvasChange[];    // blocks or lines that appear
  codeRef?: string;         // key of the snippet unlocked
};

type Option = {
  id: string;
  label: string;
  correct: boolean;
  consequence: string;      // what happens in a real system
};

type Level = {
  id: string;
  track: "backend" | "frontend" | "database";
  title: string;
  concepts: string[];
  steps: (StepBase & Step)[];
};
```

Each step is checked by a pure function `checkStep(step, action)`. Keep it separate from React and cover it with tests.

File layout:

```
src/
  app/                 routes
  components/canvas/   canvas and custom blocks
  components/game/     mission panel, palette, code drawer
  engine/              types, schema, checkStep, simulation
  store/               Zustand store
  content/levels/      one JSON file per level
  content/snippets/    {stack}/{codeRef}.ts
```

## 7. First level to build: Backend authentication

| Step | Instruction | Correct action | Wrong options and what they cause |
| --- | --- | --- | --- |
| 1 | Add a backend server | Drag Backend | None |
| 2 | Who sends requests to it? | Drag Client, connect it to Backend | Reverse direction: the server does not start this request |
| 3 | Users need to be remembered | Drag Database, connect Backend to it | Client to Database: anyone could reach the data |
| 4 | Create sign-up | `POST /signup` | `GET /signup`: the password can end up in URLs and logs |
| 5 | How should the password be stored? | Salted hash with bcrypt | Plain text: a leak exposes every password. Reversible encryption: a stolen key exposes them all |
| 6 | Create login. What keeps the user signed in? | Signed token in an httpOnly cookie | User ID in localStorage: anyone can edit it. Sending the password every time: more chances to steal it |
| 7 | Protect `/profile` | Add auth middleware before the route | Hiding the button in the UI: the API is still open |
| 8 | Test your system | Press Run request | None |

When steps 4 to 7 are solved, small blocks appear attached to the Backend block: Signup route, Password hashing, Login route and Auth middleware. Clicking each one shows its code.

Example snippet for step 5 with Express:

```ts
import bcrypt from "bcrypt";

app.post("/signup", async (req, res) => {
  const { email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  await db.users.create({ email, passwordHash });
  res.status(201).json({ message: "Account created" });
});
```

Snippets are short teaching examples. The code drawer must say that real apps also need input validation, error handling and rate limiting.

## 8. Run request: showing connectivity

This is the most important feature for system design. After building, the student watches a dot move along the connections, with a log line at each block: Client sends `POST /login`, Backend looks up the user, Database returns the record, password is compared, token is returned.

Include a “Try to break it” button with two cases: wrong password, and a request to `/profile` with no token. The dot turns red at the block that rejects it. The path is defined in the level file.

## 9. Scoring and feedback

- 10 points for a correct answer on the first try, 5 after a retry.
- Using a hint costs 2 points.
- No lives and no timer, so students can experiment.
- Level end shows the finished diagram, the concepts learned and one recap question asking the student to explain a choice.

## 10. Later levels

| Track | Levels in order |
| --- | --- |
| Backend | Auth, REST CRUD, validation and errors, caching, background jobs |
| Frontend | Components, state, calling an API, forms and login, loading and error states |
| Database | Tables and keys, relationships, queries, indexes, transactions |
| System design (unlocks after all three) | Load balancer, cache, read replicas, queue, CDN, handling a server failure |

In system design levels, add a “traffic” slider. Overloaded blocks turn red until the student adds the right component. A simple capacity number per block is enough.

## 11. Build order

Finish and test each phase before starting the next.

1. **Setup:** project, routes, layout, empty canvas. Done when the app runs with no type or lint errors.
2. **Engine:** types, Zod schema, `checkStep`, store. Done when tests pass for right and wrong actions.
3. **Canvas:** palette, drag and tap placement, connecting, custom blocks. Done when it works with mouse and touch.
4. **Auth level:** level JSON, mission panel, feedback. Done when a student can finish all steps.
5. **Code drawer:** Express snippets and explanations.
6. **Run request:** animation, log and break-it cases.
7. **Progress:** score, localStorage, reset button, progress page.
8. **Polish:** responsive layout, dark mode, keyboard access, Playwright playthrough.

After the auth level works, add one short level each for Frontend and Database to prove that new levels need only new content files.

## 12. Rules for the coding agent

- Build one phase at a time, then stop and report what was done and how to test it.
- Do not hardcode lesson content inside components.
- Ask before adding a library that is not listed in section 3.
- Check current official documentation for installation and APIs.
- Do not add accounts, payments, a server database or AI features in version 1.

## 13. First message to send the agent

> Read this whole spec. Summarise your plan and list any questions. Then build phase 1 only and wait for my approval before phase 2.

## 14. Detailed instructions for each phase

Phase 1 (setup) is complete. Send one phase at a time, test it, then send the next. Where this section is more detailed than sections 1 to 13, follow this section.

### Phase 2: Game engine

Build the logic with no UI.

- In `engine/types.ts`, add `BlockKind`: client, backend, database, signupRoute, passwordHash, loginRoute, authMiddleware.
- Define `CanvasChange` as adding a block (with an id and optional parent) or adding a connection.
- Add a fourth step type, `run`, for Run request.
- Define `Action` as place, choose, connect or run.
- `checkStep(step, action)` returns `{ correct, message, adds }` and never changes its inputs.
- Write Zod schemas that match the types. A choice step must have exactly one correct option.
- The Zustand store holds the level, step index, blocks, connections, attempts, hints used and score. Actions: `loadLevel`, `submit`, `useHint`, `reset`.
- Score each step: 10 first try, 5 after a retry, minus 2 if the hint was used, never below 0. Place, connect and run steps score the same way.

**Done when:** tests cover right actions, wrong actions, reversed connections, scoring and an invalid level file.

### Phase 3: Canvas

- Build a custom React Flow node with an icon, label and state (normal, correct, error).
- The palette shows only the blocks the level has unlocked.
- Support drag with pointer events, and tap a block then tap the canvas.
- Students connect blocks by dragging between handles, or by tapping two blocks in order.
- Every action goes through `submit`. A rejected block or line is not kept.
- Child blocks, such as Login route, sit inside or beside the Backend block without overlapping.

**Done when:** placing and connecting work with mouse, touch and keyboard on a 375 px wide screen and a desktop.

### Phase 4: Backend auth level

Create `content/levels/backend-auth.json` from section 7, split into these steps:

1. Place Backend.
2. Place Client.
3. Connect Client to Backend.
4. Place Database.
5. Connect Backend to Database.
6. Choose the sign-up request.
7. Choose password storage.
8. Choose how login is remembered.
9. Choose how to protect `/profile`.
10. Run request.

- Build the mission panel: instruction, progress (step 3 of 10), options, hint and feedback.
- Shuffle option order.
- A wrong option shows its consequence and stays on the same step.
- Add the home page flow: track cards, then stack picker, then the level. Only Backend with Express is open for now.
- Until phase 6, step 10 completes when the button is pressed.

**Done when:** a new student can finish the level from the home page without outside help.

### Phase 5: Code viewer

- Clicking a block opens the drawer with its snippet, highlighted by Shiki.
- Snippets live in `content/snippets/express/`, one file for each `codeRef`: server, signup, password-hash, login, auth-middleware, database.
- Each has a title, up to 25 lines of code and three plain sentences: what it does, why it matters, what would break without it.
- The login snippet compares with `bcrypt.compare`, signs a token that expires, reads the secret from an environment variable and sets the cookie with `httpOnly`, `secure` and `sameSite`.
- Login returns the same error for an unknown email and a wrong password.
- The middleware rejects a missing or invalid token with status 401.
- A block with no code yet shows a short explanation only.

**Done when:** every block in the level opens correct content, and the drawer closes with Escape.

### Phase 6: Run request

- Add `scenarios` to the level file: id, title, and an ordered list of hops with from, to, log text and result (ok or rejected).
- Scenarios: successful login, wrong password, profile with a valid token, profile with no token.
- Animate a dot along each connection, highlight the receiving block and add the log line.
- Show responses travelling back to the Client.
- Add Play, Pause, Step and Replay controls.
- With reduced motion turned on, highlight blocks one by one without the moving dot.

**Done when:** all four scenarios play correctly, and rejected requests turn red at the right block.

### Phase 7: Progress and scoring

- Save completed levels, best score, chosen stack and current step in localStorage, with a version number.
- Handle empty or damaged data by starting fresh without crashing.
- Level end screen: score, finished diagram, concepts learned and one recap question with three options.
- `/progress` lists levels as locked, open or done, and has a reset button with a confirmation.

**Done when:** refreshing mid-level restores the canvas and step.

### Phase 8: Polish and testing

- Responsive layout: on phones the mission panel becomes a bottom sheet.
- Dark mode, visible focus outlines, screen reader labels and feedback announced to screen readers.
- Add a three-tip first-time tutorial that can be skipped.
- Playwright test: finish the auth level, including one wrong answer and a page refresh.

**Done when:** tests, lint, type check and production build all pass.

### Phase 9: Frontend and Database levels

Add one level for each track using React and PostgreSQL snippets. Extend `BlockKind` and the icons as needed, but keep the engine unchanged.

| Level | Build steps | Choices to teach | Run request |
| --- | --- | --- | --- |
| Frontend: login form | Place Browser, Login form, API; connect them | Keep input in component state; show loading and error messages; let the server set the cookie | Success and wrong password |
| Database: users and posts | Place users table, posts table; connect them | Primary key; foreign key `posts.user_id`; index on `user_id` for finding a user’s posts | Fetch one user’s posts |

**Done when:** both tracks can be played from the home page.

### Phase 10: System design levels

- Unlock after one level in each track is complete.
- Level 1: add a load balancer and a second backend server.
- Level 2: add a cache for repeated reads.
- Level 3: add a queue and worker for sending emails.
- Each block has a capacity in requests per second. A traffic slider turns overloaded blocks red. This needs a small, tested simulation function in `engine/`.
- Explain the trade-off in each level, such as a cache returning old data.

**Done when:** each level is overloaded before the fix and healthy after it at the target traffic.

### Message to send for each phase

> Phase \[previous number\] is approved. Build phase \[number\] from section 14 of the spec. Do not start the next phase. Run tests, lint and type check, then tell me what you built, how to test it and any problems.
