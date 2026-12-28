import { HomeScreen } from "@/components/home/HomeScreen";
import { getProviderOptions } from "@/lib/providers/catalog";

/**
 * Server component so the provider list comes from the adapter registry, which keeps
 * the server-only parsing code (cheerio) out of the client bundle.
 */
export default function HomePage() {
  return <HomeScreen providers={getProviderOptions()} />;
}
