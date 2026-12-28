/**
 * The provider list for the lookup form. `enabled` is derived from the adapter
 * registry, so an entry lights up on its own as soon as its adapter is registered.
 */
import { DISCOS } from "./discos";
import { isProviderSupported } from "./registry";

export type ProviderOption = {
  code: string;
  label: string;
  region: string;
  enabled: boolean;
};

export function getProviderOptions(): ProviderOption[] {
  return DISCOS.map((disco) => ({
    ...disco,
    enabled: isProviderSupported(disco.code),
  }));
}
