export const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." },
];

const ALIASES = { exam: "examination", exams: "examination", fee: "fees", assignment: "assignments", scholarships: "scholarship" };

export function lookupUniversityInformation(topic) {
  const key = String(topic).toLowerCase().trim().replace(/\s+/g, " ");
  const canonical = ALIASES[key] ?? key;
  const hit = universityInformation.find((r) => r.topic === canonical);
  return hit
    ? { found: true, topic: hit.topic, information: hit.information }
    : { found: false, topic: key, message: "No information available for this topic.", availableTopics: universityInformation.map((r) => r.topic) };
}
