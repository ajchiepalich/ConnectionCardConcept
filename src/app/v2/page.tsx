import type { Metadata } from "next";
import { ConnectionCardV2Page } from "@/components/connection-card/v2/ConnectionCardV2Page";

export const metadata: Metadata = {
  title: "Let's Connect | Church of the Highlands",
  description:
    "Tell us how to reach you, share a next step, and send a prayer request.",
};

export default async function ConnectionCardV2Route({
  searchParams,
}: {
  searchParams: Promise<{ returning?: string | string[] }>;
}) {
  const params = await searchParams;
  const returning = params.returning;
  const recognized =
    returning === "1" ||
    (Array.isArray(returning) && returning.includes("1"));

  return (
    <ConnectionCardV2Page
      key={recognized ? "returning" : "guest"}
      recognized={recognized}
    />
  );
}
