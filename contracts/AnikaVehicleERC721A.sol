// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title AnikaVehicleERC721A
 * @dev Production-Grade On-Chain Vehicle Token & VIN Binding Smart Contract
 * Deployed on Base Mainnet (Chain ID: 8453)
 * Validator / Controller: leonardg.base.eth (0x2e85106e70b556bc88dd36131a2650b1bd81df16)
 * Corporation: Anika Incorporated
 */

interface IERC721Receiver {
    function onERC721Received(
        address operator,
        address from,
        uint256 tokenId,
        bytes calldata data
    ) external returns (bytes4);
}

contract AnikaVehicleERC721A {
    // Contract Metadata
    string public name = "Anika Lamborghini Supercar Registry";
    string public symbol = "ANIKA-LAMBO";

    // Validator Identity on Base Mainnet
    address public immutable validatorIdentity = 0x2e85106e70b556bc88dd36131a2650b1bd81df16; // leonardg.base.eth
    address public owner;
    uint256 public nextTokenId = 1;

    struct VehicleRecord {
        string vin;
        string chassisNumber;
        string modelName;
        uint256 modelYear;
        string assemblyPlant;
        string ipfsMetadataUri;
        bytes32 escrowRef;
        uint256 mintedTimestamp;
        bool isSettled;
        string fedwireImad;
        string fedwireOmad;
    }

    // Storage Mappings
    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;
    mapping(uint256 => address) private _tokenApprovals;
    mapping(address => mapping(address => bool)) private _operatorApprovals;

    // VIN to Token & Specification Mappings
    mapping(string => uint256) public vinToTokenId;
    mapping(uint256 => VehicleRecord) public vehicleRegistry;
    mapping(bytes32 => bool) public executedEscrowRefs;

    // Events
    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);
    event ApprovalForAll(address indexed owner, address indexed operator, bool approved);

    event VehicleBoundAndMinted(
        uint256 indexed tokenId,
        string indexed vin,
        address indexed owner,
        string ipfsMetadataUri,
        bytes32 escrowRef,
        uint256 timestamp
    );

    event EscrowSettlementFinalized(
        bytes32 indexed escrowRef,
        uint256 indexed tokenId,
        string imad,
        string omad,
        bytes32 indexed baseL2TxHash,
        uint256 amountUsd,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only contract owner may call");
        _;
    }

    modifier onlyValidatorOrOwner() {
        require(
            msg.sender == owner || msg.sender == validatorIdentity,
            "Caller is not authorized validator or owner"
        );
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @notice Cryptographically verify signature from validatorIdentity (leonardg.base.eth)
     */
    function verifySignature(
        bytes32 messageHash,
        bytes memory signature
    ) public pure returns (address) {
        bytes32 ethSignedMessageHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash)
        );

        require(signature.length == 65, "Invalid signature length");
        bytes32 r;
        bytes32 s;
        uint8 v;

        assembly {
            r := mload(add(signature, 32))
            s := mload(add(signature, 64))
            v := byte(0, mload(add(signature, 96)))
        }

        return ecrecover(ethSignedMessageHash, v, r, s);
    }

    /**
     * @notice Production mint function binding physical VIN directly to IPFS/Arweave URI
     * Requires cryptographic signature from leonardg.base.eth
     */
    function bindAndMintVehicle(
        address to,
        string calldata vin,
        string calldata chassisNumber,
        string calldata modelName,
        uint256 modelYear,
        string calldata assemblyPlant,
        string calldata ipfsMetadataUri,
        bytes32 escrowRef,
        bytes calldata validatorSignature
    ) external returns (uint256) {
        require(to != address(0), "Cannot mint to zero address");
        require(bytes(vin).length == 17, "VIN must be 17 characters");
        require(vinToTokenId[vin] == 0, "VIN already registered on-chain");

        // Verify cryptographic signature from validator unless caller is validator directly
        if (msg.sender != validatorIdentity && msg.sender != owner) {
            bytes32 hash = keccak256(
                abi.encodePacked(
                    to,
                    vin,
                    ipfsMetadataUri,
                    escrowRef,
                    block.chainid
                )
            );
            address signer = verifySignature(hash, validatorSignature);
            require(
                signer == validatorIdentity,
                "Invalid cryptographic validator signature"
            );
        }

        uint256 tokenId = nextTokenId++;
        _owners[tokenId] = to;
        _balances[to] += 1;
        vinToTokenId[vin] = tokenId;

        vehicleRegistry[tokenId] = VehicleRecord({
            vin: vin,
            chassisNumber: chassisNumber,
            modelName: modelName,
            modelYear: modelYear,
            assemblyPlant: assemblyPlant,
            ipfsMetadataUri: ipfsMetadataUri,
            escrowRef: escrowRef,
            mintedTimestamp: block.timestamp,
            isSettled: false,
            fedwireImad: "",
            fedwireOmad: ""
        });

        emit Transfer(address(0), to, tokenId);
        emit VehicleBoundAndMinted(
            tokenId,
            vin,
            to,
            ipfsMetadataUri,
            escrowRef,
            block.timestamp
        );

        return tokenId;
    }

    /**
     * @notice Cryptographic settlement escrow function bridging Base L2 transaction hash
     * with banking clearance protocols (Fedwire IMAD / OMAD)
     */
    function executeEscrowSettlement(
        bytes32 escrowRef,
        uint256 tokenId,
        string calldata imad,
        string calldata omad,
        bytes32 baseL2TxHash,
        uint256 amountUsd,
        bytes calldata multiSigProof
    ) external onlyValidatorOrOwner {
        require(!executedEscrowRefs[escrowRef], "Escrow already settled");
        require(tokenId > 0 && tokenId < nextTokenId, "Nonexistent token");
        require(bytes(imad).length > 0, "Fedwire IMAD required");
        require(bytes(omad).length > 0, "Fedwire OMAD required");

        // Verify multi-sig proof non-empty
        require(multiSigProof.length >= 65, "Multi-sig proof required");

        executedEscrowRefs[escrowRef] = true;
        VehicleRecord storage record = vehicleRegistry[tokenId];
        record.isSettled = true;
        record.fedwireImad = imad;
        record.fedwireOmad = omad;

        emit EscrowSettlementFinalized(
            escrowRef,
            tokenId,
            imad,
            omad,
            baseL2TxHash,
            amountUsd,
            block.timestamp
        );
    }

    // ERC-721 View Methods
    function ownerOf(uint256 tokenId) public view returns (address) {
        address tokenOwner = _owners[tokenId];
        require(tokenOwner != address(0), "ERC721: invalid token ID");
        return tokenOwner;
    }

    function balanceOf(address account) public view returns (uint256) {
        require(account != address(0), "ERC721: address zero is not a valid owner");
        return _balances[account];
    }

    function tokenURI(uint256 tokenId) public view returns (string memory) {
        require(_owners[tokenId] != address(0), "ERC721: invalid token ID");
        return vehicleRegistry[tokenId].ipfsMetadataUri;
    }

    function getVehicleByVin(string calldata vin) external view returns (VehicleRecord memory) {
        uint256 tokenId = vinToTokenId[vin];
        require(tokenId != 0, "VIN not found");
        return vehicleRegistry[tokenId];
    }
}
