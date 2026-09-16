// =============================================================================
// GoInnovior Form Generator — Code.gs
// =============================================================================
const PARENT_FOLDER_ID = "1mMVMeVWM2d0-5MpeBAxDadG_ClFvKEmM";

// Specify current batch to generate
const CURRENT_BATCH = "Batch 01"; // Change as needed, e.g. "Batch 01", "Batch 02", etc.

const STAFF_EDITORS = [
  "kahafil.ora@gmail.com",
  "mail.tasnimrahman@gmail.com"
];

const COLUMN_LABELS = [
  "Theoretical Knowledge",
  "Practical / Real Project Experience",
];

const COURSES = {
  cyber_net_v1: {
    title: "Cybersecurity & Networking Internship Program",
    description:
      "Pre-Enrollment Self-Assessment\n\n" +
      "This form helps us understand what you already know before you join the program. " +
      "There is no right or wrong answer — please tick honestly. Your answers do not " +
      "disqualify you from applying; they help us place you at the right starting point " +
      "and prepare the right support for you.",
    declarationText:
      "I confirm that the information provided in this self-assessment is accurate " +
      "to the best of my knowledge.",
    modules: [
      {
        name: "Month 1 — Foundations (Online)",
        topics: [
          "Linux Fundamentals",
        ],
      },
      {
        name: "Month 2 — Networking (Offline)",
        topics: [
          "Networking Foundations & Devices",
          "OSI/TCP-IP Deep Dive & Subnetting",
          "Packet Tracer Basics",
          "Wireless Networking & Access Point Configuration",
        ],
      },
      {
        name: "Month 3 — Cybersecurity & Enterprise Systems (Offline)",
        topics: [
          "CIA Triad & Cybersecurity Foundations",
          "NGFW Firewall Walkthrough",
          "Kali Linux & Offensive Security Tools",
          "Enterprise Email Configuration & Security (Microsoft Defender)",
        ],
      },
      {
        name: "Month 4 — Cloud & Enterprise Security (Offline)",
        topics: [
          "Azure/AWS Networking & DevSecOps Automation",
          "Enterprise EDR Setup & Demonstration",
          "Enterprise XDR & SIEM",
        ],
      },
    ],
  },
};

function runGenerateForm() {
  const courseId = "cyber_net_v1";
  generateForm(courseId, CURRENT_BATCH);
}

function generateForm(courseId, batchNumber = CURRENT_BATCH) {
  const course = COURSES[courseId];
  if (!course) {
    throw new Error(
      `[ERROR] Course ID "${courseId}" not found in COURSES. ` +
      `Available keys: ${Object.keys(COURSES).join(", ")}`
    );
  }

  const parentFolder = DriveApp.getFolderById(PARENT_FOLDER_ID);

  // 1. Get or create Course Folder
  let courseFolder;
  const existingCourseFolders = parentFolder.getFoldersByName(course.title);
  if (existingCourseFolders.hasNext()) {
    courseFolder = existingCourseFolders.next();
    console.log(`Using existing course folder: "${courseFolder.getName()}"`);
  } else {
    courseFolder = parentFolder.createFolder(course.title);
    console.log(`Created course folder: "${courseFolder.getName()}"`);
  }

  // 2. Get or create Batch-specific Sub-folder inside Course Folder
  let batchFolder;
  const existingBatchFolders = courseFolder.getFoldersByName(batchNumber);
  if (existingBatchFolders.hasNext()) {
    batchFolder = existingBatchFolders.next();
    console.log(`Using existing batch folder: "${batchFolder.getName()}"`);
  } else {
    batchFolder = courseFolder.createFolder(batchNumber);
    console.log(`Created batch folder: "${batchFolder.getName()}"`);
  }

  // 3. Check if Form already exists in this Batch Folder
  const formTitle = `${course.title} – ${batchNumber}`;
  const existingForms = batchFolder.getFilesByName(formTitle);
  if (existingForms.hasNext()) {
    console.log(
      `[ABORT] A Form named "${formTitle}" already exists in the batch folder.\n` +
      `Delete or rename the existing Form before re-running.\n` +
      `Batch Folder: ${batchFolder.getUrl()}`
    );
    return;
  }

  // 4. Create the Form
  const form = FormApp.create(formTitle);
  form.setDescription(course.description);
  
  try {
    form.setCollectEmail(true);
  } catch (e) {
    // Ignored if not supported
  }

  try {
    form.setRequireLogin(false);
  } catch (e) {
    // Ignored: Not supported on consumer (@gmail.com) accounts
  }

  try {
    form.setShowLinkToRespondAgain(false);
  } catch (e) {}

  try {
    form.setLimitOneResponsePerUser(false);
  } catch (e) {}

  // Applicant Information Section
  form.addSectionHeaderItem()
    .setTitle("Applicant Information");

  form.addTextItem()
    .setTitle("Full Name")
    .setRequired(true);

  form.addTextItem()
    .setTitle("Phone Number")
    .setRequired(true);

  form.addTextItem()
    .setTitle("Batch Number")
    .setHelpText("Assigned batch (e.g., " + batchNumber + ")")
    .setRequired(true);

  form.addTextItem()
    .setTitle("Date")
    .setHelpText("DD / MM / YYYY")
    .setRequired(true);

  form.addTextItem()
    .setTitle("Educational Background")
    .setRequired(true);

  form.addSectionHeaderItem()
    .setTitle("How to Fill In the Checklist")
    .setHelpText(
      "For each topic below, tick the box(es) that apply to you. " +
      "You may tick both boxes, one box, or leave both blank if you have no exposure to a topic yet.\n\n" +
      "Theoretical Knowledge — you understand the concept (from study, coursework, or reading) " +
      "but have not applied it hands-on.\n\n" +
      "Practical / Real Project Experience — you have used this in a lab, personal project, " +
      "coursework project, or real workplace setting."
    );

  // Module Sections & Checkbox Grids
  for (const module of course.modules) {
    form.addPageBreakItem()
      .setTitle(module.name);

    form.addCheckboxGridItem()
      .setTitle(module.name)
      .setRows(module.topics)
      .setColumns(COLUMN_LABELS)
      .setRequired(false);
  }

  // Declaration Section
  form.addPageBreakItem()
    .setTitle("Applicant Declaration");

  form.addCheckboxItem()
    .setTitle(course.declarationText)
    .setChoiceValues(["I confirm"])
    .setRequired(true);

  // Add Staff Editors to the Form
  for (const email of STAFF_EDITORS) {
    try {
      form.addEditor(email);
      console.log(`Added editor: ${email}`);
    } catch (e) {
      console.log(`[WARNING] Could not add editor "${email}": ${e.message}`);
    }
  }

  // 5. Create Linked Response Spreadsheet & Add Staff Editors
  const sheetTitle = `${course.title} – ${batchNumber} – Responses`;
  const sheet = SpreadsheetApp.create(sheetTitle);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  for (const email of STAFF_EDITORS) {
    try {
      sheet.addEditor(email);
    } catch (e) {
      console.log(`[WARNING] Could not add sheet editor "${email}": ${e.message}`);
    }
  }

  // 6. Move Form and Sheet into the Batch Folder
  DriveApp.getFileById(form.getId()).moveTo(batchFolder);
  DriveApp.getFileById(sheet.getId()).moveTo(batchFolder);

  console.log("=".repeat(60));
  console.log("✅  Form generated successfully!");
  console.log(`Course:                    ${course.title}`);
  console.log(`Batch:                     ${batchNumber}`);
  console.log(`Form (send to applicants): ${form.getPublishedUrl()}`);
  console.log(`Form (staff editor):       ${form.getEditUrl()}`);
  console.log(`Response Sheet:            ${sheet.getUrl()}`);
  console.log(`Batch Folder:              ${batchFolder.getUrl()}`);
  console.log(`Course Folder:             ${courseFolder.getUrl()}`);
  console.log("=".repeat(60));
}
