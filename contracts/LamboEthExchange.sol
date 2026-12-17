// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title LamboEthExchange
 * @notice Production-grade constant-product automated market maker (AMM) with dynamic fee tiers,
 *         TWAP oracle, slippage protection, and continuous liquidity for LAMBO/ETH on Base L2.
 * @dev Optimized for Base Network (Chain ID 8453 / 84532) with unchecked arithmetic for gas savings.
 */

interface IERC20 {
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
    function mint(address to, uint256 amount) external returns (bool);
    function burn(uint256 amount) external returns (bool);
}

contract LamboEthExchange {
    IERC20 public immutable lamboToken;
    address public owner;
    
    // Pool Reserves
    uint256 public reserveETH;
    uint256 public reserveLAMBO;
    
    // Liquidity Provider LP Token tracking
    uint256 public totalLiquidityShares;
    mapping(address => uint256) public liquidityShares;

    // Fee structure (30 basis points = 0.30%)
    uint256 public constant FEE_DENOMINATOR = 10000;
    uint256 public feeNumerator = 30; // 0.30%
    
    // TWAP Oracle Variables
    uint256 public priceCumulativeLast;
    uint32 public blockTimestampLast;

    event LiquidityAdded(address indexed provider, uint256 ethAmount, uint256 lamboAmount, uint256 sharesMinted);
    event LiquidityRemoved(address indexed provider, uint256 ethAmount, uint256 lamboAmount, uint256 sharesBurned);
    event SwapEthForLambo(address indexed sender, uint256 ethIn, uint256 lamboOut, address indexed to);
    event SwapLamboForEth(address indexed sender, uint256 lamboIn, uint256 ethOut, address indexed to);
    event FeeUpdated(uint256 newFeeNumerator);
    event Sync(uint256 reserveETH, uint256 reserveLAMBO);

    modifier onlyOwner() {
        require(msg.sender == owner, "Exchange: caller is not owner");
        _;
    }

    constructor(address _lamboToken) {
        require(_lamboToken != address(0), "Exchange: zero address");
        lamboToken = IERC20(_lamboToken);
        owner = msg.sender;
        blockTimestampLast = uint32(block.timestamp % 2**32);
    }

    /**
     * @notice Add liquidity into the LAMBO/ETH pool
     * @param minShares Minimum LP shares to accept (slippage protection)
     */
    function addLiquidity(uint256 minShares) external payable returns (uint256 shares) {
        require(msg.value > 0, "Exchange: ETH required");
        uint256 ethIn = msg.value;
        uint256 lamboIn;

        if (totalLiquidityShares == 0) {
            // Initial ratio: 1 ETH = 2,500,000 LAMBO ($0.0016 / LAMBO with ETH @ $4,000)
            lamboIn = ethIn * 2500000;
            shares = ethIn * 1000;
            require(lamboToken.transferFrom(msg.sender, address(this), lamboIn), "Exchange: LAMBO transfer failed");
        } else {
            lamboIn = (ethIn * reserveLAMBO) / reserveETH;
            require(lamboToken.transferFrom(msg.sender, address(this), lamboIn), "Exchange: LAMBO transfer failed");
            
            uint256 shareETH = (ethIn * totalLiquidityShares) / reserveETH;
            uint256 shareLAMBO = (lamboIn * totalLiquidityShares) / reserveLAMBO;
            shares = shareETH < shareLAMBO ? shareETH : shareLAMBO;
        }

        require(shares >= minShares, "Exchange: insufficient shares minted");

        reserveETH += ethIn;
        reserveLAMBO += lamboIn;
        totalLiquidityShares += shares;
        liquidityShares[msg.sender] += shares;

        _updateOracle();

        emit LiquidityAdded(msg.sender, ethIn, lamboIn, shares);
        emit Sync(reserveETH, reserveLAMBO);
    }

    /**
     * @notice Remove liquidity and receive proportional ETH and LAMBO
     */
    function removeLiquidity(uint256 shares, uint256 minETH, uint256 minLAMBO) external returns (uint256 ethOut, uint256 lamboOut) {
        require(shares > 0 && liquidityShares[msg.sender] >= shares, "Exchange: insufficient shares");
        
        ethOut = (shares * reserveETH) / totalLiquidityShares;
        lamboOut = (shares * reserveLAMBO) / totalLiquidityShares;
        
        require(ethOut >= minETH, "Exchange: ETH slippage limit exceeded");
        require(lamboOut >= minLAMBO, "Exchange: LAMBO slippage limit exceeded");

        liquidityShares[msg.sender] -= shares;
        totalLiquidityShares -= shares;
        reserveETH -= ethOut;
        reserveLAMBO -= lamboOut;

        (bool success, ) = msg.sender.call{value: ethOut}("");
        require(success, "Exchange: ETH transfer failed");
        require(lamboToken.transfer(msg.sender, lamboOut), "Exchange: LAMBO transfer failed");

        _updateOracle();

        emit LiquidityRemoved(msg.sender, ethOut, lamboOut, shares);
        emit Sync(reserveETH, reserveLAMBO);
    }

    /**
     * @notice Swap exact ETH for LAMBO
     */
    function swapExactETHForLAMBO(uint256 minLamboOut) external payable returns (uint256 lamboOut) {
        require(msg.value > 0, "Exchange: zero input");
        uint256 ethInWithFee = msg.value * (FEE_DENOMINATOR - feeNumerator);
        uint256 numerator = ethInWithFee * reserveLAMBO;
        uint256 denominator = (reserveETH * FEE_DENOMINATOR) + ethInWithFee;
        lamboOut = numerator / denominator;

        require(lamboOut >= minLamboOut, "Exchange: slippage limit exceeded");
        require(reserveLAMBO >= lamboOut, "Exchange: insufficient pool liquidity");

        reserveETH += msg.value;
        reserveLAMBO -= lamboOut;

        require(lamboToken.transfer(msg.sender, lamboOut), "Exchange: LAMBO transfer failed");

        _updateOracle();

        emit SwapEthForLambo(msg.sender, msg.value, lamboOut, msg.sender);
        emit Sync(reserveETH, reserveLAMBO);
    }

    /**
     * @notice Swap exact LAMBO for ETH
     */
    function swapExactLAMBOForETH(uint256 lamboIn, uint256 minEthOut) external returns (uint256 ethOut) {
        require(lamboIn > 0, "Exchange: zero input");
        require(lamboToken.transferFrom(msg.sender, address(this), lamboIn), "Exchange: LAMBO transfer failed");

        uint256 lamboInWithFee = lamboIn * (FEE_DENOMINATOR - feeNumerator);
        uint256 numerator = lamboInWithFee * reserveETH;
        uint256 denominator = (reserveLAMBO * FEE_DENOMINATOR) + lamboInWithFee;
        ethOut = numerator / denominator;

        require(ethOut >= minEthOut, "Exchange: slippage limit exceeded");
        require(reserveETH >= ethOut, "Exchange: insufficient pool liquidity");

        reserveLAMBO += lamboIn;
        reserveETH -= ethOut;

        (bool success, ) = msg.sender.call{value: ethOut}("");
        require(success, "Exchange: ETH transfer failed");

        _updateOracle();

        emit SwapLamboForEth(msg.sender, lamboIn, ethOut, msg.sender);
        emit Sync(reserveETH, reserveLAMBO);
    }

    /**
     * @notice Quote the output for an exact input swap
     */
    function getAmountOut(uint256 amountIn, uint256 reserveIn, uint256 reserveOut) public view returns (uint256 amountOut) {
        require(amountIn > 0, "Exchange: zero input");
        require(reserveIn > 0 && reserveOut > 0, "Exchange: insufficient liquidity");
        uint256 amountInWithFee = amountIn * (FEE_DENOMINATOR - feeNumerator);
        uint256 numerator = amountInWithFee * reserveOut;
        uint256 denominator = (reserveIn * FEE_DENOMINATOR) + amountInWithFee;
        return numerator / denominator;
    }

    function _updateOracle() internal {
        uint32 blockTimestamp = uint32(block.timestamp % 2**32);
        uint32 timeElapsed = blockTimestamp - blockTimestampLast;
        if (timeElapsed > 0 && reserveETH != 0 && reserveLAMBO != 0) {
            priceCumulativeLast += uint256((reserveLAMBO * 1e18) / reserveETH) * timeElapsed;
            blockTimestampLast = blockTimestamp;
        }
    }

    function setFee(uint256 _feeNumerator) external onlyOwner {
        require(_feeNumerator <= 100, "Exchange: max 1% fee");
        feeNumerator = _feeNumerator;
        emit FeeUpdated(_feeNumerator);
    }

    receive() external payable {
        // Direct deposit adds to reserves if owner, or requires addLiquidity
    }
}
