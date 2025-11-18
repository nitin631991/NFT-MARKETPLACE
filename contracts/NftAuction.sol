// SPDX-License-Identifier: MIT
pragma solidity ^0.8.4;
import "contracts/NFTMarketplace.sol";

// interface IERC721 {
//     function transferFrom(address _from, address _to, uint256 _nftId) external;
//     function approve(address to, uint256 tokenId) external;
//     function getApproved(uint256 tokenId) external view returns (address);
// }

contract NftAuction is NFTMarketplace {
    uint256 private constant DURATION = 2 days;

    IERC721 public nft;
    uint256 public nftId;

    address payable public seller;
    uint256 public startingPrice;
    uint256 public discountRate;
    uint256 public startAt;
    uint256 public expiresAt;

    event AuctionInitialized(
        address indexed seller,
        uint256 startingPrice,
        uint256 discountRate,
        uint256 nftId
    );
    event NftBought(address indexed buyer, uint256 price, uint256 nftId);

    // Initialize the auction
    function initializeAuction(
        uint256 _startingPrice,
        uint256 _discountRate,
        address _nft,
        uint256 _nftId,
        address _seller
    ) external {
        seller = payable(_seller);
        startingPrice = _startingPrice;
        discountRate = _discountRate;
        startAt = block.timestamp;
        expiresAt = block.timestamp + DURATION;

        require(
            _startingPrice >= _discountRate * DURATION,
            "Starting price is too low"
        );

        nft = IERC721(_nft);
        nftId = _nftId;

        // Automatically approve the contract to handle the NFT
        // nft.approve(address(this), _nftId);

        // emit AuctionInitialized(
        //     msg.sender,
        //     _startingPrice,
        //     _discountRate,
        //     _nftId
        // );
    }

    // Get the current price of the NFT
    function getPrice() public view returns (uint256) {
        uint256 timeElapsed = block.timestamp - startAt;
        uint256 discount = discountRate * timeElapsed;

        return startingPrice - discount;
    }

    // Buy the NFT
    function buy() external payable {
        require(block.timestamp < expiresAt, "This NFT bidding has ended");

        uint256 price = getPrice();
        require(
            msg.value >= price,
            "The amount of ETH sent is less than the price of the token"
        );

        // Ensure the contract is approved to transfer the NFT
        require(
            nft.getApproved(nftId) == address(this),
            "Contract is not approved to transfer this NFT"
        );

        nft.transferFrom(seller, msg.sender, nftId);

        uint256 refund = msg.value - price;

        if (refund > 0) {
            payable(msg.sender).transfer(refund);
        }
        selfdestruct(seller);

        emit NftBought(msg.sender, price, nftId);
    }

    //Fetch Starting Price
    function getStartingPrice() public view returns (uint256) {
        return startingPrice;
    }
}

//
// pragma solidity ^0.8.4;

// interface IERC721 {
//     function transferFrom(address _from, address _to, uint256 _nftId) external;
// }

// contract NftAuction {
//     uint256 private constant DURATION = 2 days;

//     IERC721 public nft;
//     uint256 public nftId;

//     address payable public seller;
//     uint256 public startingPrice;
//     uint256 public discountRate;
//     uint256 public startAt;
//     uint256 public expiresAt;

//     // constructor(
//     //     uint256 _startingPrice,
//     //     uint256 _discountRate,
//     //     address _nft,
//     //     uint256 _nftId
//     // ) {
//     //     seller = payable(msg.sender);
//     //     startingPrice = _startingPrice;
//     //     discountRate = _discountRate;
//     //     startAt = block.timestamp;
//     //     expiresAt = block.timestamp + DURATION;

//     //     require(
//     //         _startingPrice >= _discountRate + DURATION,
//     //         "Starting price is too low"
//     //     );

//     //     nft = IERC721(_nft);
//     //     nftId = _nftId;
//     // }

//     function initializeAuction(
//         uint256 _startingPrice,
//         uint256 _discountRate,
//         address _nft,
//         uint256 _nftId
//     ) external {
//         seller = payable(msg.sender);
//         startingPrice = _startingPrice;
//         discountRate = _discountRate;
//         startAt = block.timestamp;
//         expiresAt = block.timestamp + DURATION;

//         require(
//             _startingPrice >= _discountRate * DURATION,
//             "Starting price is too low"
//         );

//         nft = IERC721(_nft);
//         nftId = _nftId;
//     }

//     function getPrice() public view returns (uint256) {
//         uint256 timeElapsed = block.timestamp - startAt;
//         uint256 discount = discountRate * timeElapsed;

//         return startingPrice - discount;
//     }

//     function buy() external payable {
//         require(block.timestamp < expiresAt, "This nft bidding has ended");

//         uint256 price = getPrice();
//         require(
//             msg.value >= price,
//             "The amount of ETH send is less then the price of Token"
//         );

//         nft.transferFrom(seller, msg.sender, nftId);

//         uint256 refund = msg.value - price;

//         if (refund > 0) {
//             payable(msg.sender).transfer(refund);
//         }
//         selfdestruct(seller);
//     }
// }
