const CBC_SUBJECTS = [
  // Early years
  "Language Activities", "Mathematical Activities", "Environmental Activities",
  "Creative & Psychomotor Activities", "Religious Education",
  // Primary and junior secondary
  "English", "Kiswahili", "Mathematics", "Science & Technology", "Integrated Science",
  "Social Studies", "Creative Arts", "Physical & Health Education", "Agriculture",
  "Home Science", "Computer Studies", "Pre-Technical Studies", "Business Studies",
  // Senior secondary
  "Biology", "Chemistry", "Physics", "History", "Geography", "Music", "Visual Arts",
  "Sports Science", "Physical Education",
];

const CAMBRIDGE_SUBJECTS = [
  "English First Language", "English as a Second Language", "Mathematics", "Science",
  "Global Perspectives", "ICT", "Art & Design", "Music", "Physical Education",
  "Biology", "Chemistry", "Physics", "Computer Science", "Business Studies", "Economics",
  "Geography", "History", "Environmental Management", "Accounting", "Arabic", "French",
  "Sociology",
];

export type StandardSubject = { name: string; curriculum: "CBC" | "CAMBRIDGE" };

export const STANDARD_SUBJECTS: StandardSubject[] = [
  ...CBC_SUBJECTS.map((name) => ({ name, curriculum: "CBC" as const })),
  ...CAMBRIDGE_SUBJECTS.map((name) => ({ name, curriculum: "CAMBRIDGE" as const })),
];

// Builds a unique code such as MAYAKAS-CBC-MATHEMATICS.
export function subjectCode(slug: string, curriculum: string, name: string): string {
  const school = slug.replace(/[^a-z0-9]/gi, "").toUpperCase();
  const subject = name.toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${school}-${curriculum}-${subject}`;
}
