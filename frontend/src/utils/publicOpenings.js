import { useEffect, useState } from 'react';
import { opportunityApi } from './api';

export const categories = [
  ['job', 'Jobs', 'briefcase', 'Start your career'],
  ['internship', 'Internships', 'compass', 'Gain work experience'],
  ['hackathon', 'Hackathons', 'code-slash', 'Build with a team'],
  ['event', 'Events', 'calendar3', 'Connect on campus'],
];

export function deadlinePassed(item) {
  return Boolean(item.deadline && new Date(item.deadline) < new Date());
}

export function usePublicOpenings() {
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState({ status: 'loading', openings: [] });

  useEffect(() => {
    let active = true;
    opportunityApi.list({ forStudent: 'true' }).then(({ opportunities = [] }) => {
      const openings = [...opportunities].sort((a, b) => Number(deadlinePassed(a)) - Number(deadlinePassed(b)));
      if (active) setResult({ status: 'loaded', openings });
    }).catch(() => {
      if (active) setResult({ status: 'error', openings: [] });
    });
    return () => { active = false; };
  }, [request]);

  function retry() {
    setResult({ status: 'loading', openings: [] });
    setRequest(value => value + 1);
  }

  return { ...result, retry };
}
