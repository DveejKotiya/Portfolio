import { useEffect, useState } from 'react';
import { FALLBACK_GITHUB_STATS, GitHubStatsSnapshot } from '../data/portfolio';

export interface GitHubStatsState {
  stats: GitHubStatsSnapshot;
  loading: boolean;
  source: 'snapshot' | 'live-api' | 'fallback';
}

export function useGitHubStats(): GitHubStatsState {
  const [state, setState] = useState<GitHubStatsState>({
    stats: FALLBACK_GITHUB_STATS,
    loading: true,
    source: 'fallback',
  });

  useEffect(() => {
    let active = true;

    async function loadStats() {
      try {
        const res = await fetch(`./stats.json?cache=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const json = (await res.json()) as Partial<GitHubStatsSnapshot> & { status?: string };
          if (json && json.status !== 'pending' && typeof json.public_repos === 'number') {
            if (!active) return;
            setState({
              stats: {
                updated_at: json.updated_at,
                public_repos: json.public_repos ?? FALLBACK_GITHUB_STATS.public_repos,
                followers: json.followers ?? FALLBACK_GITHUB_STATS.followers,
                stars: json.stars ?? FALLBACK_GITHUB_STATS.stars,
                forks: json.forks ?? FALLBACK_GITHUB_STATS.forks,
                languages: json.languages ?? FALLBACK_GITHUB_STATS.languages,
              },
              loading: false,
              source: 'snapshot',
            });
            return;
          }
        }
      } catch {
        // Ignore and try live public GitHub API next
      }

      try {
        const [userRes, reposRes] = await Promise.all([
          fetch('https://api.github.com/users/DveejKotiya'),
          fetch('https://api.github.com/users/DveejKotiya/repos?per_page=100'),
        ]);
        if (userRes.ok && reposRes.ok) {
          const user = (await userRes.json()) as {
            public_repos?: number;
            followers?: number;
          };
          const repos = (await reposRes.json()) as Array<{
            stargazers_count?: number;
            forks_count?: number;
            language?: string | null;
            size?: number;
          }>;
          const stars = repos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0);
          const forks = repos.reduce((sum, r) => sum + (r.forks_count ?? 0), 0);
          const languages: Record<string, number> = {};
          repos.forEach((r) => {
            if (r.language) {
              languages[r.language] = (languages[r.language] ?? 0) + Math.max(100, (r.size ?? 10) * 100);
            }
          });
          if (!active) return;
          setState({
            stats: {
              updated_at: new Date().toISOString(),
              public_repos: user.public_repos ?? FALLBACK_GITHUB_STATS.public_repos,
              followers: user.followers ?? FALLBACK_GITHUB_STATS.followers,
              stars,
              forks,
              languages: Object.keys(languages).length ? languages : FALLBACK_GITHUB_STATS.languages,
            },
            loading: false,
            source: 'live-api',
          });
          return;
        }
      } catch {
        // Fallback to verified snapshot
      }

      if (active) {
        setState({
          stats: FALLBACK_GITHUB_STATS,
          loading: false,
          source: 'fallback',
        });
      }
    }

    void loadStats();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
