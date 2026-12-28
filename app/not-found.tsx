import Link from "next/link";
import { Page } from "@/components/Page";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <Page title="Page not found" intro="The link may be old, or mistyped.">
      <Link href="/" className={buttonClass("primary")}>
        Go to your meters
      </Link>
    </Page>
  );
}
