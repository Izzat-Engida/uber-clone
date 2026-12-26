import { useAuth } from "@clerk/clerk-expo";
import { useCallback, useEffect, useRef, useState } from "react";

/** Returns a function that calls our API as the signed-in user. */
export const useApi = () => {
  const { getToken } = useAuth();
  const tokenRef = useRef(getToken);
  useEffect(() => {
    tokenRef.current = getToken;
  });

  return useCallback(async <T>(url: string, body?: object): Promise<T> => {
    const token = await tokenRef.current();
    const response = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body && { "Content-Type": "application/json" }),
      },
      body: body && JSON.stringify(body),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result) {
      throw new Error(result?.error || "Something went wrong. Please try again.");
    }
    return result.data;
  }, []);
};

/** Loads data from our API. Pass null to wait until the url is known. */
export const useFetch = <T>(url: string | null) => {
  const api = useApi();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  const refetch = useCallback(async () => {
    if (!url) return;
    const request = ++latest.current;
    setLoading(true);
    try {
      const result = await api<T>(url);
      if (request !== latest.current) return;
      setData(result);
      setError(null);
    } catch (err) {
      if (request === latest.current) setError((err as Error).message);
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, [api, url]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, setData, loading, error, refetch };
};
