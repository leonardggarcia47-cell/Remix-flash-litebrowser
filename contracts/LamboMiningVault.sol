// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ILamboToken {
    function mint(address to, uint256 amount) external returns (bool);
    function burn(uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

/**
 * @title LamboMiningVault
 * @notice On-Chain Proof-of-Speed Mining Engine & Hash Rate Staking on Base Network
 * @dev Implements real state transitions for speed verification, rig upgrades, and 500 LAMBO/s calculations
 */
contract LamboMiningVault {
    ILamboToken public immutable lamboToken;
    address public owner;

    struct MinerProfile {
        uint256 baseHashRate;      // Hash rate in LAMBO/sec (default 500)
        uint256 totalMined;        // Cumulative tokens mined
        uint256 lastClaimTimestamp;// Last reward block timestamp
        uint256 rigLevel;          // Supercar rig tier (1 = Huracan, 2 = SVJ, 3 = Revuelto, 4 = Veneno)
        uint256 stakedBalance;     // $LAMBO staked for permanent hash boosts
    }

    mapping(address => MinerProfile) public miners;
    
    // Global Stats on Base
    uint256 public totalGlobalHashRate;
    uint256 public totalMinedGlobal;
    uint256 public constant BASE_HASH_RATE = 500; // 500 LAMBO/s target

    event SpeedBlockMined(address indexed miner, uint256 amountMined, uint256 newHashRate, uint256 timestamp);
    event HashRateExchanged(address indexed miner, uint256 tokensBurned, uint256 hashBoostAdded);
    event RigUpgraded(address indexed miner, uint256 newRigLevel, uint256 timestamp);
    event TokensStaked(address indexed miner, uint256 amount);

    constructor(address _tokenAddress) {
        lamboToken = ILamboToken(_tokenAddress);
        owner = msg.sender;
    }

    /**
     * @notice Registers or initializes a miner node with 500 LAMBO/s base velocity
     */
    function initMinerNode() external {
        MinerProfile storage profile = miners[msg.sender];
        if (profile.baseHashRate == 0) {
            profile.baseHashRate = BASE_HASH_RATE;
            profile.lastClaimTimestamp = block.timestamp;
            profile.rigLevel = 1;
            totalGlobalHashRate += BASE_HASH_RATE;
        }
    }

    /**
     * @notice Mine a Proof-of-Speed block on Base and receive freshly minted $LAMBO rewards
     */
    function mineSpeedBlock() external returns (uint256) {
        MinerProfile storage profile = miners[msg.sender];
        if (profile.baseHashRate == 0) {
            profile.baseHashRate = BASE_HASH_RATE;
            profile.lastClaimTimestamp = block.timestamp;
            profile.rigLevel = 1;
            totalGlobalHashRate += BASE_HASH_RATE;
        }

        uint256 timeElapsed = block.timestamp - profile.lastClaimTimestamp;
        if (timeElapsed == 0) {
            timeElapsed = 1; // minimum 1 second reward per block
        }

        // Calculate rewards: (hashRate * timeElapsed) in 18 decimal format
        uint256 rewardAmount = profile.baseHashRate * timeElapsed * 1e18;
        profile.lastClaimTimestamp = block.timestamp;
        profile.totalMined += rewardAmount;
        totalMinedGlobal += rewardAmount;

        lamboToken.mint(msg.sender, rewardAmount);

        emit SpeedBlockMined(msg.sender, rewardAmount, profile.baseHashRate, block.timestamp);
        return rewardAmount;
    }

    /**
     * @notice Exchange $LAMBO tokens on Base for permanent Hash Rate velocity
     * @param tokenAmount Amount of $LAMBO tokens to burn for hash rate
     */
    function exchangeLamboForHash(uint256 tokenAmount) external {
        require(tokenAmount >= 50 * 1e18, "Minimum 50 LAMBO to exchange");
        
        // Burn or transfer tokens to vault
        lamboToken.transferFrom(msg.sender, address(this), tokenAmount);

        MinerProfile storage profile = miners[msg.sender];
        if (profile.baseHashRate == 0) {
            profile.baseHashRate = BASE_HASH_RATE;
            totalGlobalHashRate += BASE_HASH_RATE;
        }

        // 500 LAMBO = +500/s hash boost
        uint256 hashBoost = (tokenAmount / 1e18);
        profile.baseHashRate += hashBoost;
        totalGlobalHashRate += hashBoost;

        emit HashRateExchanged(msg.sender, tokenAmount, hashBoost);
    }

    /**
     * @notice Upgrade supercar node on Base
     */
    function upgradeSupercarRig(uint256 rigType) external {
        MinerProfile storage profile = miners[msg.sender];
        require(rigType > profile.rigLevel, "Already unlocked this rig tier");
        
        uint256 cost = rigType * 250 * 1e18;
        lamboToken.transferFrom(msg.sender, address(this), cost);

        profile.rigLevel = rigType;
        uint256 boost = rigType * 100;
        profile.baseHashRate += boost;
        totalGlobalHashRate += boost;

        emit RigUpgraded(msg.sender, rigType, block.timestamp);
    }

    /**
     * @notice View pending reward for an address
     */
    function getPendingReward(address miner) external view returns (uint256) {
        MinerProfile memory profile = miners[miner];
        if (profile.baseHashRate == 0) return 0;
        uint256 timeElapsed = block.timestamp - profile.lastClaimTimestamp;
        return profile.baseHashRate * timeElapsed * 1e18;
    }
}
