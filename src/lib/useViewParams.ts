import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

type Changes = Record<string, string | undefined>;

// Keep shareable state in one URL update, including the proposal fragment.
export function useViewParams() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const update = useCallback(
    (changes: Changes, fragment = hash) => {
      const next = new URLSearchParams(search);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      navigate(
        { pathname, search: next.toString(), hash: fragment },
        { replace: true },
      );
    },
    [pathname, search, hash, navigate],
  );
  return { params: new URLSearchParams(search), update };
}
