/**
 * HinkalDesk Companion MCP Tool Server (JSON-RPC 2.0 over stdio)
 * Designed to pair with official `@hinkal/mcp@0.0.8` for policy-capped BNB Chain private payouts
 * and live GCP AMD SEV hardware attestation verification before an AI agent signs a shielded tx.
 */
import readline from 'node:readline';
import { verifyHinkalBscStack, HINKAL_API, BSC_HINKAL_CONTRACTS } from '../sdk/verify-hinkal-bsc.mjs';

const TOOLS = [
  {
    name: 'hinkaldesk_verify_bsc_enclave',
    description: 'Verifies live BNB Smart Chain Mainnet (Chain 56) Hinkal contracts and fresh GCP AMD SEV enclave attestation before executing shielded flows.',
    inputSchema: { type: 'object', properties: {}, required: [] }
  },
  {
    name: 'hinkaldesk_build_private_send',
    description: 'Builds a policy-checked Hinkal public-to-public private_send payload on BNB Chain Mainnet (Chain 56).',
    inputSchema: {
      type: 'object',
      properties: {
        tokenSymbol: { type: 'string', default: 'USDT' },
        amountUsd: { type: 'number' },
        maxPolicyUsd: { type: 'number', default: 500 },
        recipient: { type: 'string' }
      },
      required: ['amountUsd', 'recipient']
    }
  }
];

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch { return; }
  const reply = (result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: req.id, result }) + '\n');

  if (req.method === 'initialize') {
    return reply({ protocolVersion: '2024-11-05', serverInfo: { name: 'hinkaldesk-bnb-mcp', version: '1.0.0' }, capabilities: { tools: {} } });
  }
  if (req.method === 'tools/list') {
    return reply({ tools: TOOLS });
  }
  if (req.method === 'tools/call') {
    const { name, arguments: args = {} } = req.params || {};
    if (name === 'hinkaldesk_verify_bsc_enclave') {
      const data = await verifyHinkalBscStack();
      return reply({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
    }
    if (name === 'hinkaldesk_build_private_send') {
      const cap = Number(args.maxPolicyUsd ?? 500);
      const amt = Number(args.amountUsd ?? 0);
      if (amt <= 0 || amt > cap) {
        return reply({ isError: true, content: [{ type: 'text', text: `Policy rejected: amount ${amt} exceeds cap ${cap}` }] });
      }
      const payload = {
        endpoint: `POST ${HINKAL_API}/private-send`,
        chainId: 56,
        hinkalEntrypoint: BSC_HINKAL_CONTRACTS.Hinkal,
        tokenSymbol: args.tokenSymbol || 'USDT',
        amountUsd: amt,
        recipient: args.recipient
      };
      return reply({ content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] });
    }
  }
});
