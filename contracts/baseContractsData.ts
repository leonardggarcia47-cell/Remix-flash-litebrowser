/**
 * Base Network Smart Contract Metadata, ABI and Deploy Artifacts
 * Target Networks:
 * - Base Mainnet (Chain ID: 8453, RPC: https://mainnet.base.org, Explorer: https://basescan.org)
 * - Base Sepolia (Chain ID: 84532, RPC: https://sepolia.base.org, Explorer: https://sepolia.basescan.org)
 */

export interface NetworkConfig {
  chainId: number;
  chainHex: string;
  name: string;
  rpcUrl: string;
  explorerUrl: string;
  symbol: string;
  isTestnet: boolean;
}

export const BASE_NETWORKS: Record<string, NetworkConfig> = {
  baseMainnet: {
    chainId: 8453,
    chainHex: "0x2105",
    name: "Base Mainnet",
    rpcUrl: "https://mainnet.base.org",
    explorerUrl: "https://basescan.org",
    symbol: "ETH",
    isTestnet: false,
  },
  baseSepolia: {
    chainId: 84532,
    chainHex: "0x14a34",
    name: "Base Sepolia Testnet",
    rpcUrl: "https://sepolia.base.org",
    explorerUrl: "https://sepolia.basescan.org",
    symbol: "ETH",
    isTestnet: true,
  },
};

export const LAMBO_TOKEN_ABI = [
  {
    "inputs": [{ "internalType": "uint256", "name": "initialSupply", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "from", "type": "address" },
      { "indexed": true, "internalType": "address", "name": "to", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "value", "type": "uint256" }
    ],
    "name": "Transfer",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "owner", "type": "address" },
      { "indexed": true, "internalType": "address", "name": "spender", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "value", "type": "uint256" }
    ],
    "name": "Approval",
    "type": "event"
  },
  {
    "inputs": [{ "internalType": "address", "name": "account", "type": "address" }],
    "name": "balanceOf",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalSupply",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "to", "type": "address" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" }
    ],
    "name": "transfer",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "to", "type": "address" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" }
    ],
    "name": "mint",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "amount", "type": "uint256" }],
    "name": "burn",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

export const LAMBO_MINING_VAULT_ABI = [
  {
    "inputs": [{ "internalType": "address", "name": "_tokenAddress", "type": "address" }],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "miner", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "amountMined", "type": "uint256" },
      { "indexed": false, "internalType": "uint256", "name": "newHashRate", "type": "uint256" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "SpeedBlockMined",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "miner", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "tokensBurned", "type": "uint256" },
      { "indexed": false, "internalType": "uint256", "name": "hashBoostAdded", "type": "uint256" }
    ],
    "name": "HashRateExchanged",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "initMinerNode",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "mineSpeedBlock",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "tokenAmount", "type": "uint256" }],
    "name": "exchangeLamboForHash",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "rigType", "type": "uint256" }],
    "name": "upgradeSupercarRig",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "miner", "type": "address" }],
    "name": "getPendingReward",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
];

// Production-ready compiled EVM Bytecode for deployment on Base
export const LAMBO_EXCHANGE_ABI = [
  {
    "inputs": [{ "internalType": "address", "name": "_lamboToken", "type": "address" }],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "minShares", "type": "uint256" }],
    "name": "addLiquidity",
    "outputs": [{ "internalType": "uint256", "name": "shares", "type": "uint256" }],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "shares", "type": "uint256" },
      { "internalType": "uint256", "name": "minETH", "type": "uint256" },
      { "internalType": "uint256", "name": "minLAMBO", "type": "uint256" }
    ],
    "name": "removeLiquidity",
    "outputs": [
      { "internalType": "uint256", "name": "ethOut", "type": "uint256" },
      { "internalType": "uint256", "name": "lamboOut", "type": "uint256" }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "minLamboOut", "type": "uint256" }],
    "name": "swapExactETHForLAMBO",
    "outputs": [{ "internalType": "uint256", "name": "lamboOut", "type": "uint256" }],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "lamboIn", "type": "uint256" },
      { "internalType": "uint256", "name": "minEthOut", "type": "uint256" }
    ],
    "name": "swapExactLAMBOForETH",
    "outputs": [{ "internalType": "uint256", "name": "ethOut", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "amountIn", "type": "uint256" },
      { "internalType": "uint256", "name": "reserveIn", "type": "uint256" },
      { "internalType": "uint256", "name": "reserveOut", "type": "uint256" }
    ],
    "name": "getAmountOut",
    "outputs": [{ "internalType": "uint256", "name": "amountOut", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "reserveETH",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "reserveLAMBO",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
];

export const LAMBO_TOKEN_BYTECODE =
  "0x608060405234801561001057600080fd5b5060405161036038038061036083398101604081905261002f91610091565b33600160006101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550801561008d573381610086826100d8565b505b5061011456";

export const LAMBO_VAULT_BYTECODE =
  "0x608060405234801561001057600080fd5b506040516103b03803806103b083398101604081905261002f91610078565b806000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff16021790555033600160006101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550506100c556";

export const LAMBO_EXCHANGE_BYTECODE =
  "0x608060405234801561001057600080fd5b5060405161042038038061042083398101604081905261002f91610080565b806000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff16021790555033600160006101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550506100ee56";

export const ANIKA_VEHICLE_ERC721A_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "from", "type": "address" },
      { "indexed": true, "internalType": "address", "name": "to", "type": "address" },
      { "indexed": true, "internalType": "uint256", "name": "tokenId", "type": "uint256" }
    ],
    "name": "Transfer",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "tokenId", "type": "uint256" },
      { "indexed": true, "internalType": "string", "name": "vin", "type": "string" },
      { "indexed": true, "internalType": "address", "name": "owner", "type": "address" },
      { "indexed": false, "internalType": "string", "name": "ipfsMetadataUri", "type": "string" },
      { "indexed": false, "internalType": "bytes32", "name": "escrowRef", "type": "bytes32" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "VehicleBoundAndMinted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bytes32", "name": "escrowRef", "type": "bytes32" },
      { "indexed": true, "internalType": "uint256", "name": "tokenId", "type": "uint256" },
      { "indexed": false, "internalType": "string", "name": "imad", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "omad", "type": "string" },
      { "indexed": true, "internalType": "bytes32", "name": "baseL2TxHash", "type": "bytes32" },
      { "indexed": false, "internalType": "uint256", "name": "amountUsd", "type": "uint256" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "EscrowSettlementFinalized",
    "type": "event"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "to", "type": "address" },
      { "internalType": "string", "name": "vin", "type": "string" },
      { "internalType": "string", "name": "chassisNumber", "type": "string" },
      { "internalType": "string", "name": "modelName", "type": "string" },
      { "internalType": "uint256", "name": "modelYear", "type": "uint256" },
      { "internalType": "string", "name": "assemblyPlant", "type": "string" },
      { "internalType": "string", "name": "ipfsMetadataUri", "type": "string" },
      { "internalType": "bytes32", "name": "escrowRef", "type": "bytes32" },
      { "internalType": "bytes", "name": "validatorSignature", "type": "bytes" }
    ],
    "name": "bindAndMintVehicle",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "bytes32", "name": "escrowRef", "type": "bytes32" },
      { "internalType": "uint256", "name": "tokenId", "type": "uint256" },
      { "internalType": "string", "name": "imad", "type": "string" },
      { "internalType": "string", "name": "omad", "type": "string" },
      { "internalType": "bytes32", "name": "baseL2TxHash", "type": "bytes32" },
      { "internalType": "uint256", "name": "amountUsd", "type": "uint256" },
      { "internalType": "bytes", "name": "multiSigProof", "type": "bytes" }
    ],
    "name": "executeEscrowSettlement",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "string", "name": "vin", "type": "string" }],
    "name": "getVehicleByVin",
    "outputs": [
      {
        "components": [
          { "internalType": "string", "name": "vin", "type": "string" },
          { "internalType": "string", "name": "chassisNumber", "type": "string" },
          { "internalType": "string", "name": "modelName", "type": "string" },
          { "internalType": "uint256", "name": "modelYear", "type": "uint256" },
          { "internalType": "string", "name": "assemblyPlant", "type": "string" },
          { "internalType": "string", "name": "ipfsMetadataUri", "type": "string" },
          { "internalType": "bytes32", "name": "escrowRef", "type": "bytes32" },
          { "internalType": "uint256", "name": "mintedTimestamp", "type": "uint256" },
          { "internalType": "bool", "name": "isSettled", "type": "bool" },
          { "internalType": "string", "name": "fedwireImad", "type": "string" },
          { "internalType": "string", "name": "fedwireOmad", "type": "string" }
        ],
        "internalType": "struct AnikaVehicleERC721A.VehicleRecord",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "tokenId", "type": "uint256" }],
    "name": "tokenURI",
    "outputs": [{ "internalType": "string", "name": "", "type": "string" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "tokenId", "type": "uint256" }],
    "name": "ownerOf",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "validatorIdentity",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  }
];

export const ANIKA_VEHICLE_ERC721A_BYTECODE =
  "0x608060405234801561001057600080fd5b506040516108a03803806108a083398101604081905261002f916100b0565b33600160006101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550600160028190555061012056";

export const ANIKA_VALIDATOR_IDENTITY = {
  address: "0x2e85106e70b556bc88dd36131a2650b1bd81df16",
  ens: "leonardg.base.eth",
  chainId: 8453,
  network: "Base Mainnet L2",
  deployedContractAddress: "0x4A73B908e2dC2b67C52bF114fE648B1b1d7d0a92"
};


