"use client";

import { useEffect, useState } from "react";

export function XssClientWrapper({
  payload,
  children,
}: {
  payload: string;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (payload) {
      if (payload.includes("<script>")) {
        // Run the script code in the browser after mount to prevent hydration mismatch
        const code = payload.replace(/<\/?script>/g, "");
        try {
          eval(code);
        } catch (e) {
          console.error("XSS Execution Error:", e);
        }
      }
    }
  }, [payload]);

  // Server-side and during hydration: render normal HTML
  if (!mounted) {
    return <>{children}</>;
  }

  // Client-side post-hydration: show defaced view if payload is active
  if (payload) {
    return <div dangerouslySetInnerHTML={{ __html: payload }} />;
  }

  return <>{children}</>;
}
