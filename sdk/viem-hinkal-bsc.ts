/**
 * HinkalDesk Type-Safe Viem Client for BNB Smart Chain Mainnet (Chain 56)
 * Uses `as const` TypeScript ABIs, native BigInt precision, and EIP-6963 compatible wallet transport.
 */
import { createPublicClient, createWalletClient, custom, getContract, http, type Address, type Hex } from 'viem';
import { bsc } from 'viem/chains';

export const HINKAL_BSC_ADDRESSES = {
  hinkal:        '0x7cb60446d7635C68EDf1c568cac74A1f98c1Cfa4' as Address,
  hinkalWallet:  '0xb34e79F356aBd059DF1B1ef0A136Db65f6659e49' as Address,
  hinkalHelper:  '0x22EC8949E47795E01A8e42D60f7681075071fD95' as Address,
  hinkalWrapper: '0x0fAb8C78cC588D2dc2B96971685747FC980c08fb' as Address
} as const;

export const ERC20_MINIMAL_ABI = [
  {
    type: 'function',
    name: 'balanceOf',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: 'balance', type: 'uint256' }]
  },
  {
    type: 'function',
    name: 'decimals',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint8' }]
  },
  {
    type: 'function',
    name: 'symbol',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'string' }]
  }
] as const;

export function createBscPublicClient(rpcUrl = 'https://bsc-dataseed.binance.org') {
  return createPublicClient({ chain: bsc, transport: http(rpcUrl) });
}

export function createEip6963WalletClient(eip1193Provider: unknown, account: Address) {
  return createWalletClient({
    account,
    chain: bsc,
    transport: custom(eip1193Provider as Parameters<typeof custom>[0])
  });
}

export async function verifyAllHinkalContractsViem(rpcUrl?: string) {
  const client = createBscPublicClient(rpcUrl);
  const blockNumber: bigint = await client.getBlockNumber();
  const entries = await Promise.all(
    (Object.entries(HINKAL_BSC_ADDRESSES) as [keyof typeof HINKAL_BSC_ADDRESSES, Address][]).map(async ([name, address]) => {
      const bytecode: Hex | undefined = await client.getBytecode({ address });
      const runtimeBytes = bytecode && bytecode.length > 2 ? (bytecode.length - 2) / 2 : 0;
      return [name, { address, live: runtimeBytes > 0, runtimeBytes }] as const;
    })
  );
  return { chainId: bsc.id, blockNumber, contracts: Object.fromEntries(entries) };
}

export async function readShieldedAssetBalance(tokenAddress: Address, owner: Address, rpcUrl?: string) {
  const client = createBscPublicClient(rpcUrl);
  const token = getContract({ address: tokenAddress, abi: ERC20_MINIMAL_ABI, client });
  const [symbol, decimals, rawBalance] = await Promise.all([
    token.read.symbol(),
    token.read.decimals(),
    token.read.balanceOf([owner])
  ]);
  return { symbol, decimals, rawBalance };
}
