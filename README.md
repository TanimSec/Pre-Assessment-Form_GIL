# GoInnovior Form Generator

A Google Apps Script that generates pre-enrollment self-assessment forms for GoInnovior's internship/workshop programs. Each run produces a native Google Form (with a linked response Sheet), organized in Drive by course and batch — driven entirely by data, so adding a new course or batch never requires touching the form-building logic.

**Contents:** [What it does](#what-it-does) · [Setup](#setup) · [Adding a new course](#adding-a-new-course) · [Editing an existing course](#editing-an-existing-course) · [Known issues](#known-issues) · [Folder structure](#folder-structure-in-drive)

```mermaid
flowchart LR
  C[Course data<br/>modules and topics] --> S[Apps Script]
  B[Batch name] --> S
  S --> Q{Form already exists?}
  Q -- yes --> X[Stop, no duplicate]
  Q -- no --> F[Google Form] --> R[Response Sheet]
  F --> D[(Drive<br/>course / batch folder)]
  R --> D
  D --> T[Shared with staff]
```

## What it does

For a given course and batch, the script:

1. Creates (or reuses) a course folder, then a batch sub-folder inside it, in a parent Drive folder.
2. Builds a Google Form with:
   - An **Applicant Information** section (name, phone, batch, date, educational background)
   - An instructional section explaining the checklist
   - One **Checkbox Grid** per course module — topics as rows, `Theoretical Knowledge` / `Practical / Real Project Experience` as columns
   - A final **declaration** checkbox
3. Creates a linked response **Spreadsheet** and shares both the Form and Sheet with the configured staff editors.
4. Moves the Form and Sheet into the batch folder.
5. Logs the applicant-facing URL, the staff editor URL, the response Sheet URL, and the folder URLs.

Re-running is safe: if a Form with the same title already exists in the batch folder, the script aborts instead of creating a duplicate.

## Prerequisites

- A Google account (personal Gmail or Workspace) with access to Drive, Forms, and Sheets.
- A Drive folder to act as the parent container — copy its ID from the folder's URL.
- [clasp](https://github.com/google/clasp) if you want to push/pull this repo from the command line, or just paste `Code.gs` directly into [script.google.com](https://script.google.com).

## Setup

1. Create a new Apps Script project (or clone this repo with `clasp clone <scriptId>` if one already exists).
2. Copy `Code.gs` into the project.
3. Set the constants at the top of the file:

   | Constant | Description |
   |---|---|
   | `PARENT_FOLDER_ID` | Drive folder ID where course/batch folders are created |
   | `CURRENT_BATCH` | Which batch to generate this run, e.g. `"Batch 01"` |
   | `STAFF_EDITORS` | Array of emails to grant Form + Sheet edit access |
   | `COLUMN_LABELS` | The two checkbox-grid column headers (defaults match the assessment design) |

4. Add or edit a course under `COURSES` (see [Adding a new course](#adding-a-new-course) below).
5. Save, then select `runGenerateForm` in the function dropdown and click **Run**.
6. On first run, Google will prompt for authorization — approve the Drive, Forms, and Sheets scopes.
7. Check the **Execution log** for the generated Form and Sheet URLs.

## Adding a new course

Add a new entry to the `COURSES` object using its own key:

```javascript
const COURSES = {
  cyber_net_v1: { /* existing course */ },

  your_new_course_id: {
    title: "Course Title",
    description: "Shown at the top of the form.",
    declarationText: "I confirm that the information provided is accurate.",
    modules: [
      {
        name: "Module Name",
        topics: ["Topic 1", "Topic 2"],
      },
      // more modules...
    ],
  },
};
```

Then update `runGenerateForm()` to point at the new `courseId` (or call `generateForm("your_new_course_id", "Batch 01")` directly), and run it. No other part of the script needs to change.

## Editing an existing course

Editing `COURSES` only affects **new** Forms generated after the change — it does not retroactively update a Form that's already live, since the Form is a snapshot created at generation time. To update a course already sent to applicants, either:

- Edit the live Form directly in the Forms UI for minor tweaks, or
- Rename/delete the existing Form in its batch folder and re-run the generator to regenerate it from the updated data.

Either way, existing collected responses in the linked Sheet are untouched.

## Known issues

### `Exception: This operation is not supported` on `setRequireLogin()`

`Form.setRequireLogin()` only works on forms owned by a **Google Workspace** account — it throws on personal `@gmail.com` accounts, since consumer accounts don't support the same-domain sign-in restriction. If you're running this under a personal account, don't call `setRequireLogin()` at all (`false` is already the default). This repo's `Code.gs` has that call removed for this reason.

### Single-topic modules

A module with only one topic still renders as a one-row Checkbox Grid, which Google Forms supports without issue — but it's worth a visual check the first time a course has one.

## Folder structure in Drive

```
Parent Folder (PARENT_FOLDER_ID)
└── <Course Title>
    └── <Batch Name>
        ├── <Course Title> – <Batch Name>              (Form)
        └── <Course Title> – <Batch Name> – Responses   (Sheet)
```

## License

Internal GoInnovior tooling — not published for external distribution.


## Contact

Made by **Tasnim Rahman Tanim** · [GitHub](https://github.com/TanimSec) · [LinkedIn](https://www.linkedin.com/in/contacttasnimrahmantanim)
