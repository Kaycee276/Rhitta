import test from "node:test";
import assert from "node:assert/strict";
import {
  RHITTA_BLUE_THEME,
  createRhittaBlueClient,
} from "../config/blueConfig";
import { STELLAR_NETWORK_PASSPHRASE } from "../utils/stellarConfig";

test("createRhittaBlueClient initializes BlueClient with StellarWalletsKitAdapter", () => {
  const client = createRhittaBlueClient();
  const connectors = client.getConnectors();

  assert.equal(connectors.length, 1);
  assert.equal(connectors[0].id, "stellar-wallets-kit");
  assert.equal(connectors[0].name, "Stellar Wallets");
  assert.equal(client.getNetworkPassphrase(), STELLAR_NETWORK_PASSPHRASE);
});

test("RHITTA_BLUE_THEME defines accessible Rhitta brand styling tokens", () => {
  assert.equal(RHITTA_BLUE_THEME.accentColor, "#dc2626");
  assert.equal(RHITTA_BLUE_THEME.accentColorForeground, "#ffffff");
  assert.equal(RHITTA_BLUE_THEME.backgroundColor, "#18181b");
});
