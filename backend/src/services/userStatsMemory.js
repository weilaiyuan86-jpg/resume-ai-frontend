const statsByUser = new Map();

function getOrInit(userId) {
  if (!userId) {
    return {
      resumes: 0,
      checks: 0,
      applications: 0,
      interviews: 0,
      offers: 0,
    };
  }

  let stats = statsByUser.get(userId);
  if (!stats) {
    stats = {
      resumes: 0,
      checks: 0,
      applications: 0,
      interviews: 0,
      offers: 0,
    };
    statsByUser.set(userId, stats);
  }
  return stats;
}

export function recordResumeCreated(userId) {
  if (!userId) return;
  const stats = getOrInit(userId);
  stats.resumes += 1;
}

export function recordAtsCheck(userId) {
  if (!userId) return;
  const stats = getOrInit(userId);
  stats.checks += 1;
}

export function recordApplication(userId) {
  if (!userId) return;
  const stats = getOrInit(userId);
  stats.applications += 1;
}

export function recordInterview(userId) {
  if (!userId) return;
  const stats = getOrInit(userId);
  stats.interviews += 1;
}

export function recordOffer(userId) {
  if (!userId) return;
  const stats = getOrInit(userId);
  stats.offers += 1;
}

export function getUserStats(userId) {
  const stats = userId ? statsByUser.get(userId) : null;
  if (!stats) {
    return {
      resumes: 0,
      checks: 0,
      applications: 0,
      interviews: 0,
      offers: 0,
    };
  }
  return {
    resumes: stats.resumes,
    checks: stats.checks,
    applications: stats.applications,
    interviews: stats.interviews,
    offers: stats.offers,
  };
}

