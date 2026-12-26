import { useCallback, useEffect, useState } from 'react';
import { PROFILE } from '../data/profile';
import type { GitHubRepoApiItem, GitHubUserProfile } from '../types/os';

interface GitHubCachePayload {
  user: GitHubUserProfile | null;
  repos: Record<string, GitHubRepoApiItem>;
  fetchedAt: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
let memoryCache: GitHubCachePayload | null = null;

export interface UseGitHubDataResult {
  user: GitHubUserProfile | null;
  reposByName: Record<string, GitHubRepoApiItem>;
  isLoading: boolean;
  error: string | null;
  isRateLimited: boolean;
  lastUpdated: Date | null;
  refresh: () => void;
}

export function useGitHubData(): UseGitHubDataResult {
  const [user, setUser] = useState<GitHubUserProfile | null>(
    memoryCache?.user ?? null
  );
  const [reposByName, setReposByName] = useState<
    Record<string, GitHubRepoApiItem>
  >(memoryCache?.repos ?? {});
  const [isLoading, setIsLoading] = useState<boolean>(!memoryCache);
  const [error, setError] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(
    memoryCache ? new Date(memoryCache.fetchedAt) : null
  );

  const loadData = useCallback(async (force = false) => {
    if (
      !force &&
      memoryCache &&
      Date.now() - memoryCache.fetchedAt < CACHE_TTL_MS
    ) {
      setUser(memoryCache.user);
      setReposByName(memoryCache.repos);
      setLastUpdated(new Date(memoryCache.fetchedAt));
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setIsRateLimited(false);

    const username = PROFILE.githubUsername;
    const headers: HeadersInit = {
      Accept: 'application/vnd.github+json',
    };

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${username}`, { headers }),
        fetch(`https://api.github.com/users/${username}/repos?per_page=100`, {
          headers,
        }),
      ]);

      if (userRes.status === 403 || reposRes.status === 403) {
        setIsRateLimited(true);
        setError(
          'GitHub public API rate limit reached. Showing verified repository metadata from local config.'
        );
        setIsLoading(false);
        return;
      }

      if (!reposRes.ok) {
        throw new Error(`GitHub API responded with status ${reposRes.status}.`);
      }

      const fetchedUser: GitHubUserProfile | null = userRes.ok
        ? await userRes.json()
        : null;
      const fetchedRepos: GitHubRepoApiItem[] = await reposRes.json();

      const mapped: Record<string, GitHubRepoApiItem> = {};
      for (const repo of fetchedRepos) {
        mapped[repo.name.toLowerCase()] = repo;
      }

      const timestamp = Date.now();
      memoryCache = {
        user: fetchedUser,
        repos: mapped,
        fetchedAt: timestamp,
      };

      setUser(fetchedUser);
      setReposByName(mapped);
      setLastUpdated(new Date(timestamp));
    } catch (err) {
      setError(
        err instanceof Error
          ? `Unable to reach GitHub API (${err.message}). Showing verified local repository data.`
          : 'Unable to reach GitHub API. Showing verified local repository data.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  return {
    user,
    reposByName,
    isLoading,
    error,
    isRateLimited,
    lastUpdated,
    refresh: () => void loadData(true),
  };
}
