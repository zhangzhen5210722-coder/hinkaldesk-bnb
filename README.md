# HinkalDesk — BNB Chain Private Payments, AMD SEV Enclave Verifier & `@hinkal/mcp` Workbench

> Built for **BNB Chain Privacy Hackathon** — Track: **Hinkal — Private Transactions on BNB Chain (`$2,500 USD`)**

**Live App (GitHub Pages):** https://zhangzhen5210722-coder.github.io/hinkaldesk-bnb/  
**License:** MIT

---

## The Problem

Creators, freelancers, DAOs, and autonomous AI agents transacting on BNB Smart Chain face total financial transparency: paying a contractor or merchant from a company treasury exposes the entire payroll roster, treasury balance, and counterparty graph on BscScan. Meanwhile, developers integrating privacy enclaves rarely verify hardware attestation live in the browser before delegating funds.

## What HinkalDesk Ships

HinkalDesk is a focused, end-to-end BNB Chain (`Chain 56`) private checkout, creator payout, and AI-agent MCP workbench built around Hinkal's production stack (`@hinkal/common@0.4.2`, `@hinkal/mcp@0.0.8`, `https://api.hinkal.io`, and live BSC Mainnet contracts):

1. **Live BNB Chain Mainnet (`Chain 56`) Contract Verification (`4/4`):**
   - `Hinkal.sol` (`0x7cb60446d7635C68EDf1c568cac74A1f98c1Cfa4`) — `22,454` runtime bytes
   - `HinkalWallet.sol` (`0xb34e79F356aBd059DF1B1ef0A136Db65f6659e49`) — `3,589` runtime bytes
   - `HinkalHelper.sol` (`0x22EC8949E47795E01A8e42D60f7681075071fD95`) — `14,428` runtime bytes
   - `HinkalWrapper.sol` (`0x0fAb8C78cC588D2dc2B96971685747FC980c08fb`) — `5,611` runtime bytes
2. **Live GCP Confidential Space (`AMD SEV`) Hardware Attestation Verifier:**
   - Queries `GET https://api.hinkal.io/attestation?nonce=<fresh>` directly from the browser (`CORS` enabled) and decodes the live `RS256` attestation JWT confirming `hwmodel: GCP_AMD_SEV`, `secboot: true`, `dbgstat: disabled-since-boot`, `CIRCUITS_BUCKET_NAME: hinkal-verifiers-v4`, container SHA-256 digest, and the enclave's ECDSA P-256 public key.
3. **All 4 Official Hinkal Privacy Flows on BSC Mainnet (`50` Live Shielded Tokens):**
   - **Public → Private** (`POST /deposit`) — shield treasury BNB/USDT/USDC/FDUSD into `Hinkal.sol`
   - **Private → Private** (`POST /transfer`) — shielded UTXO transfers hiding payer, payee, and amount
   - **Private → Public** (`POST /withdraw`) — relayed unshielding hiding treasury origin
   - **Public → Public (Private Routing)** (`POST /private-send`) — zero-friction private checkout breaking the BscScan sender→recipient graph
4. **AI-Agent `@hinkal/mcp@0.0.8` Companion Workbench (`mcp/hinkaldesk-mcp-server.mjs`):**
   - Interactive JSON-RPC 2.0 MCP tool tester with policy-cap guards, live token/attestation tools, and copyable Claude/Cursor/Antigravity config.
5. **12/12 Live Browser Verification Suite + Type-Safe Viem Client (`sdk/viem-hinkal-bsc.ts`):**
   - Runs real assertions against BSC Mainnet RPC, `api.hinkal.io`, hardware attestation nonce matching, WebCrypto ECDSA request signing (`x-hinkal-request-signature`), all 4 flow compilers, and MCP schemas, plus an `as const` ABI / `BigInt` / EIP-6963 Viem TypeScript client.

## Transparency on Execution Modes

- **Live Mainnet Read & Enclave Attestation:** BSC Mainnet `eth_blockNumber` + `eth_getCode` across all 4 Hinkal contracts, `api.hinkal.io` `/supported-chains`, `/contract-addresses`, `/supported-tokens` (`50` BSC assets), and `/attestation?nonce=...` all execute **100% live** in the browser with zero API keys.
- **Signed Dry-Run vs. Live Wallet Session:** Users can inspect and cryptographically sign all 4 enclave request payloads in dry-run mode with zero mainnet spend, or connect MetaMask on BSC Mainnet (`Chain 56`) via EIP-6963 to produce a live wallet session signature for `POST https://api.hinkal.io/create-session`.
