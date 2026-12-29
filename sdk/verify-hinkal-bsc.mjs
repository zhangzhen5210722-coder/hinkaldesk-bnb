/**
 * HinkalDesk SDK & Live BSC Mainnet (Chain 56) Verifier
 * Uses Hinkal's production enclave API (https://api.hinkal.io) and live BNB Chain Mainnet contracts.
 */
export const HINKAL_API = 'https://api.hinkal.io';
export const BSC_MAINNET_RPC = 'https://bsc-dataseed.binance.org';
export const BSC_CHAIN_ID = 56;

export const BSC_HINKAL_CONTRACTS = {
  Hinkal:        '0x7cb60446d7635C68EDf1c568cac74A1f98c1Cfa4',
  HinkalWallet:  '0xb34e79F356aBd059DF1B1ef0A136Db65f6659e49',
  HinkalHelper:  '0x22EC8949E47795E01A8e42D60f7681075071fD95',
  HinkalWrapper: '0x0fAb8C78cC588D2dc2B96971685747FC980c08fb'
};

export async function verifyHinkalBscStack() {
  const [chainsRes, addrsRes, tokensRes, attestRes] = await Promise.all([
    fetch(`${HINKAL_API}/supported-chains`).then(r => r.json()),
    fetch(`${HINKAL_API}/contract-addresses`).then(r => r.json()),
    fetch(`${HINKAL_API}/supported-tokens`).then(r => r.json()),
    fetch(`${HINKAL_API}/attestation?nonce=hinkaldesk_cli_56`).then(r => r.json())
  ]);

  const payload = JSON.parse(Buffer.from(attestRes.jwt.split('.')[1], 'base64url').toString('utf8'));
  const bscTokens = tokensRes.tokens['56'] || [];

  const contractChecks = {};
  for (const [name, addr] of Object.entries(BSC_HINKAL_CONTRACTS)) {
    const rpcRes = await fetch(BSC_MAINNET_RPC, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_getCode', params: [addr, 'latest'] })
    }).then(r => r.json());
    contractChecks[name] = { address: addr, runtimeBytes: (rpcRes.result.length - 2) / 2 };
  }

  return {
    chainId: BSC_CHAIN_ID,
    supportedChainCount: chainsRes.chains.length,
    bscApiContracts: addrsRes.addresses['56'],
    bscShieldedTokenCount: bscTokens.length,
    enclave: {
      hwModel: payload.hwmodel,
      secboot: payload.secboot,
      dbgstat: payload.dbgstat,
      nonceMatched: payload.eat_nonce === 'hinkaldesk_cli_56',
      circuitsBucket: payload.submods?.container?.env?.CIRCUITS_BUCKET_NAME
    },
    contractChecks
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  verifyHinkalBscStack().then(res => console.log(JSON.stringify(res, null, 2)));
}
