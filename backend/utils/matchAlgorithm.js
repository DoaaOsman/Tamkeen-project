function normalize(skill) {
  return String(skill).trim().toLowerCase();
}

function calculateSkillMatch(ownedSkills = [], requiredSkills = []) {
  const owned = new Set(ownedSkills.map(normalize));
  const required = requiredSkills.map(normalize);

  if (required.length === 0) {
    return { matchPercentage: 0, matchedSkills: [], missingSkills: [], totalRequired: 0, totalMatched: 0 };
  }

  const matchedSkills = [];
  const missingSkills = [];

  required.forEach((skill, idx) => {
    if (owned.has(skill)) matchedSkills.push(requiredSkills[idx]);
    else missingSkills.push(requiredSkills[idx]);
  });

  const matchPercentage = Math.round((matchedSkills.length / required.length) * 100);

  return {
    matchPercentage, matchedSkills, missingSkills,
    totalRequired: required.length, totalMatched: matchedSkills.length,
  };
}

function rankApplicants(applicants, requiredSkills) {
  return applicants
    .map((applicant) => ({ ...applicant, ...calculateSkillMatch(applicant.skills, requiredSkills) }))
    .sort((a, b) => b.matchPercentage - a.matchPercentage);
}

function getSkillGap(studentSkills, levelRequiredSkills) {
  return calculateSkillMatch(studentSkills, levelRequiredSkills);
}

module.exports = { calculateSkillMatch, rankApplicants, getSkillGap };
