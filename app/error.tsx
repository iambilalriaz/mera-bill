"use client";

import { useEffect } from "react";
import { Page } from "@/components/Page";
import { Button } from "@/components/ui";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => console.error(error), [error]);

  return (
    <Page title="Something went wrong" intro="Your saved meters are safe. Try opening this again.">
      <Button onClick={reset}>Try again</Button>
    </Page>
  );
}
