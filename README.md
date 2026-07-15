# Assignment Submission

A mobile-first assignment submission form. It's a single React app with no
backend server — it talks directly to Airtable from the browser for both
data storage and file uploads.

The submission form **is** the landing page. Students fill it out, pick an
assignment that's still open, attach a `.doc`, `.docx`, `.pdf`, or `.zip` file, and
submit. Assignments and their deadlines are managed entirely inside Airtable
— there's no admin panel in the app.

> **Heads up on security:** because this app calls Airtable directly from
> the browser, your Airtable token ships inside the JS bundle and is visible
> to anyone who opens dev tools. Only use a token scoped to this one base
> with the minimum permissions listed below — never a token with access to
> other bases or your whole workspace.

## 1. Set up the Airtable base

Create a new Airtable base with two tables, using these **exact** table and
field names (the app reads/writes them by name).

### Table: `Assignments`

| Field name        | Field type                          |
| ------------------ | ------------------------------------ |
| `Assignment Name`  | Single line text                     |
| `Deadline`         | Date — **with "Include a time field" turned on** |

Add a row per assignment, e.g. `Assignment Name = "Assignment 1"`,
`Deadline = 2026-08-15 11:59pm`.

### Table: `Submissions`

| Field name      | Field type                                    |
| ---------------- | ---------------------------------------------- |
| `Student Name`   | Single line text                                |
| `Index Number`   | Single line text                                |
| `Section`        | Single select, with options `A` and `B`         |
| `Assignment`     | Link to another record → `Assignments` table    |
| `Document`       | Attachment                                      |
| `Submitted At`   | Created time                                    |

You don't need to add any rows here — the app creates them on submit.

## 2. Create a Personal Access Token

1. Go to [airtable.com/create/tokens](https://airtable.com/create/tokens).
2. Click **Create new token**.
3. Give it a name (e.g. "assignment-submission-app").
4. Under **Scopes**, add:
   - `data.records:read`
   - `data.records:write`
   - `data.recordComments:read` is not needed — leave it off.
5. Under **Access**, add only this one base (not "All current and future
   bases").
6. Click **Create token** and copy the value — Airtable only shows it once.

## 3. Get your Base ID

Open the base, then go to **Help → API documentation** (or visit
[airtable.com/api](https://airtable.com/api) and pick this base). The Base
ID is shown at the top and starts with `app...`.

## 4. Configure the app

Copy `.env.example` to `.env` and fill in the two values:

```bash
cp .env.example .env
```

```
VITE_AIRTABLE_TOKEN=patXXXXXXXXXXXXXX
VITE_AIRTABLE_BASE_ID=appXXXXXXXXXXXXXX
```

## 5. Install and run

```bash
npm install
npm run dev
```

Open the printed local URL (e.g. `http://localhost:5173`) — the submission
form loads there directly.

To build for production:

```bash
npm run build
npm run preview
```

## How it works

- On load, the app fetches all `Assignments` records and keeps only the
  ones whose `Deadline` (date **and** time) is still in the future. Only
  those show up in the dropdown.
- Right before submitting, the app re-checks that specific assignment's
  deadline. If it has passed in the meantime, the submission is blocked
  with a friendly error instead of being written to Airtable.
- If no assignments are currently open, the form is replaced with an empty
  state instead of being shown.
- On submit, the app creates a record in `Submissions` (linked to the
  chosen `Assignments` record) via the standard Airtable REST API, then
  uploads the file separately using Airtable's
  [Upload Attachment](https://airtable.com/developers/web/api/upload-attachment)
  endpoint against the field named `Document`. If the attachment upload
  fails, the app deletes the just-created record so you don't end up with
  orphaned submissions missing a file.

## Project structure

```
src/
  lib/
    airtable.js        # All Airtable REST API calls live here
    fileValidation.js  # File type/size validation rules
  components/
    SubmissionForm.jsx # The form itself
    FileDropzone.jsx   # Tap-to-upload / drag-and-drop file field
    SuccessScreen.jsx  # Confirmation screen after a successful submit
  App.jsx              # Loads open assignments, wires up form/success/empty states
```
