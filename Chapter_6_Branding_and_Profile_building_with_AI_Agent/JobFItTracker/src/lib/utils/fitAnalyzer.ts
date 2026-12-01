export interface FitAnalysisResult {
  score: number;
  matchingSkills: string[];
  missingSkills: string[];
  preferredMatches: string[];
  preferredMissing: string[];
  relevantKeywords: string[];
  experienceRequirements: string[];
  importantQualifications: string[];
  suggestions: string[];
  breakdown: {
    requiredScore: number;
    preferredScore: number;
    keywordScore: number;
    requiredWeight: number;
    preferredWeight: number;
    keywordWeight: number;
  };
}

const KNOWN_SKILLS_DICTIONARY = [
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "Java",
  "Go",
  "Rust",
  "C#",
  "SQL",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "GraphQL",
  "REST API",
  "Tailwind CSS",
  "CSS",
  "HTML",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Azure",
  "Terraform",
  "CI/CD",
  "GitHub Actions",
  "Git",
  "Playwright",
  "Cypress",
  "Selenium",
  "Jest",
  "Vitest",
  "Testing",
  "QA",
  "Automation",
  "Figma",
  "Design Systems",
  "Accessibility",
  "WCAG",
  "Agile",
  "Scrum",
  "Jira",
  "Product Management",
  "Data Analysis",
  "Machine Learning",
  "AI",
  "LLM",
  "Prompt Engineering",
  "Microservices",
  "System Design",
  "Performance Optimization",
  "Security",
  "OAuth",
  "IndexedDB",
  "Redux",
  "Zustand",
  "Vue",
  "Angular",
  "Svelte",
  "Express",
  "FastAPI",
  "Django",
  "Spring Boot",
  "Linux",
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsSkill(text: string, skill: string): boolean {
  const escaped = escapeRegex(skill.toLowerCase());
  const pattern = new RegExp(`(^|[^a-z0-9+])${escaped}([^a-z0-9+]|$)`, "i");
  return pattern.test(text);
}

/**
 * Transparent, deterministic browser-side keyword & qualification matching.
 * Does NOT claim LLM/AI inference — built cleanly so an AI provider can be plugged in later.
 */
export function analyzeJobFit(
  jobDescription: string,
  userSkills: string[],
  userExperienceYears: number = 0
): FitAnalysisResult {
  const jdLower = jobDescription.toLowerCase();
  const normalizedUserSkills = userSkills
    .map((s) => s.trim())
    .filter(Boolean);

  // Split JD into lines/sections to distinguish required vs preferred
  const lines = jobDescription
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let inPreferredSection = false;
  const requiredTextParts: string[] = [];
  const preferredTextParts: string[] = [];

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (
      /preferred|nice to have|bonus|plus|desired|optional/.test(lower) &&
      line.length < 80
    ) {
      inPreferredSection = true;
    } else if (
      /requirements|required|qualifications|must have|what you bring|responsibilities/.test(
        lower
      ) &&
      line.length < 80
    ) {
      inPreferredSection = false;
    }

    if (inPreferredSection || /nice to have|bonus|preferred/i.test(line)) {
      preferredTextParts.push(line);
    } else {
      requiredTextParts.push(line);
    }
  }

  const requiredText = requiredTextParts.join("\n").toLowerCase();
  const preferredText = preferredTextParts.join("\n").toLowerCase();

  // Combine dictionary + user skills for detection
  const candidatePool = Array.from(
    new Set([...KNOWN_SKILLS_DICTIONARY, ...normalizedUserSkills])
  );

  const requiredSkillsInJD: string[] = [];
  const preferredSkillsInJD: string[] = [];

  for (const skill of candidatePool) {
    const inReq = containsSkill(requiredText, skill);
    const inPref = containsSkill(preferredText, skill);
    if (inReq) {
      requiredSkillsInJD.push(skill);
    } else if (inPref) {
      preferredSkillsInJD.push(skill);
    }
  }

  const userSkillsLowerSet = new Set(normalizedUserSkills.map((s) => s.toLowerCase()));

  const matchingSkills = requiredSkillsInJD.filter((s) =>
    userSkillsLowerSet.has(s.toLowerCase()) ||
    normalizedUserSkills.some((us) => containsSkill(us, s) || containsSkill(s, us))
  );
  const missingSkills = requiredSkillsInJD.filter(
    (s) => !matchingSkills.includes(s)
  );

  const preferredMatches = preferredSkillsInJD.filter((s) =>
    userSkillsLowerSet.has(s.toLowerCase()) ||
    normalizedUserSkills.some((us) => containsSkill(us, s) || containsSkill(s, us))
  );
  const preferredMissing = preferredSkillsInJD.filter(
    (s) => !preferredMatches.includes(s)
  );

  // Extract experience requirements (e.g., "3+ years", "5-7 years")
  const expMatches = Array.from(
    new Set(
      (jobDescription.match(/\b\d+\s*(?:\+|-\s*\d+)?\s*(?:years?|yrs?)\b[^.\n]*/gi) || [])
        .map((m) => m.trim())
        .slice(0, 5)
    )
  );

  // Extract important qualifications (degree, certifications, domain phrases)
  const qualPatterns = [
    /\b(?:bachelor|master|bs|ba|ms|phd|degree)[^.\n]*/gi,
    /\b(?:experience with|proficiency in|strong knowledge of|familiarity with)[^.\n]*/gi,
  ];
  const importantQualifications: string[] = [];
  for (const pat of qualPatterns) {
    const matches = jobDescription.match(pat) || [];
    for (const m of matches) {
      const clean = m.trim();
      if (clean.length > 10 && clean.length < 140 && !importantQualifications.includes(clean)) {
        importantQualifications.push(clean);
      }
    }
  }

  // Relevant keywords found in JD
  const relevantKeywords = Array.from(
    new Set([...requiredSkillsInJD, ...preferredSkillsInJD])
  );

  // Transparent scoring weights:
  // Required skills: 65%, Preferred skills: 20%, Profile/Experience alignment: 15%
  const requiredWeight = 65;
  const preferredWeight = 20;
  const keywordWeight = 15;

  const requiredRatio =
    requiredSkillsInJD.length > 0
      ? matchingSkills.length / requiredSkillsInJD.length
      : normalizedUserSkills.length > 0
      ? 0.6
      : 0;

  const preferredRatio =
    preferredSkillsInJD.length > 0
      ? preferredMatches.length / preferredSkillsInJD.length
      : 1;

  // Check years of experience if mentioned
  let expRatio = 0.75;
  const minYearMatch = jdLower.match(/\b(\d+)\s*(?:\+|-\s*\d+)?\s*(?:years?|yrs?)/);
  if (minYearMatch) {
    const reqYears = Number(minYearMatch[1]);
    if (reqYears > 0) {
      expRatio = userExperienceYears >= reqYears ? 1 : Math.max(0.25, userExperienceYears / reqYears);
    }
  }

  const requiredScore = Math.round(requiredRatio * requiredWeight);
  const preferredScore = Math.round(preferredRatio * preferredWeight);
  const keywordScore = Math.round(expRatio * keywordWeight);

  const totalScore =
    jobDescription.trim().length < 20
      ? 0
      : Math.min(100, Math.max(0, requiredScore + preferredScore + keywordScore));

  // Suggestions
  const suggestions: string[] = [];
  if (missingSkills.length > 0) {
    suggestions.push(
      `Highlight or build projects demonstrating ${missingSkills.slice(0, 4).join(", ")} in your resume summary and bullets.`
    );
  }
  if (preferredMissing.length > 0) {
    suggestions.push(
      `Mention any exposure to preferred skills (${preferredMissing.slice(0, 3).join(", ")}) to stand out.`
    );
  }
  if (matchingSkills.length > 0) {
    suggestions.push(
      `Mirror exact terminology for your strong matches (${matchingSkills.slice(0, 4).join(", ")}) so ATS filters pick them up.`
    );
  }
  if (expMatches.length > 0) {
    suggestions.push(
      `Address the experience requirement (${expMatches[0]}) clearly in your cover note or top summary.`
    );
  }
  if (normalizedUserSkills.length === 0) {
    suggestions.push(
      "Add your skills in Settings → Skills Profile to get an accurate personalized match score."
    );
  }

  return {
    score: totalScore,
    matchingSkills,
    missingSkills,
    preferredMatches,
    preferredMissing,
    relevantKeywords,
    experienceRequirements: expMatches,
    importantQualifications: importantQualifications.slice(0, 6),
    suggestions,
    breakdown: {
      requiredScore,
      preferredScore,
      keywordScore,
      requiredWeight,
      preferredWeight,
      keywordWeight,
    },
  };
}
