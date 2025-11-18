// SPDX-License-Identifier: MIT
pragma solidity ^0.8.4;

import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";

contract NFTMarketplace is ERC721URIStorage {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;
    Counters.Counter private _itemsSold;

    uint256 listingPrice = 0.025 ether;
    address payable owner;

    uint256 public constant DECAY_RATE_PER_SECOND = 1e15;
    uint256 public constant MIN_PRICE_FLOOR = 1e17;

    mapping(uint256 => MarketItem) private idToMarketItem;

    // Offer system
    Counters.Counter private _offerIds;
    
    struct Offer {
        uint256 offerId;
        uint256 tokenId;
        address payable offerer;
        uint256 offerPrice;
        uint32 timestamp;
        bool active;
        bool accepted;
    }
    
    // Mapping from tokenId to array of offer IDs
    mapping(uint256 => uint256[]) private tokenOffers;
    // Mapping from offerId to Offer
    mapping(uint256 => Offer) private offers;
    // Mapping from offerer address to array of offer IDs
    mapping(address => uint256[]) private userOffers;

    struct MarketItem {
        uint256 tokenId;
        address payable seller;
        address payable owner;
        uint256 price;
        bool sold;
        uint256 startTime;
    }

    event MarketItemCreated(
        uint256 indexed tokenId,
        address seller,
        address owner,
        uint256 price,
        bool sold, 
        uint256 startTime
    );
    
    event OfferSubmitted(
        uint256 indexed offerId,
        uint256 indexed tokenId,
        address indexed offerer,
        uint256 offerPrice,
        uint256 timestamp
    );
    
    event OfferAccepted(
        uint256 indexed offerId,
        uint256 indexed tokenId,
        address indexed offerer,
        uint256 offerPrice
    );
    
    event OfferCancelled(
        uint256 indexed offerId,
        uint256 indexed tokenId,
        address indexed offerer
    );  

    modifier onlyOwner() {
        require(
            msg.sender == owner,
            "only owner of the marketplace can change the listing price"
        );
        _;
    }

    constructor() ERC721("Metaverse Tokens", "METT") {
        owner = payable(msg.sender);
    }

    /* Updates the listing price of the contract */
    function updateListingPrice(
        uint256 _listingPrice
    ) public payable onlyOwner {
        require(
            owner == msg.sender,
            "Only marketplace owner can update listing price."
        );
        listingPrice = _listingPrice;
    }

    /* Returns the listing price of the contract */
    function getListingPrice() public view returns (uint256) {
        return listingPrice;
    }

    /* Mints a token and lists it in the marketplace */
    function createToken(
        string memory tokenURI,
        uint256 price
    ) public payable returns (uint256) {
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();

        _mint(msg.sender, newTokenId);
        _setTokenURI(newTokenId, tokenURI); 
        createMarketItem(newTokenId, price);
        return newTokenId;
    }

    function createMarketItem(uint256 tokenId, uint256 price) private {
        require(price > 0, "Price must be at least 1 wei");
        require(
            msg.value == listingPrice, 
            "Price must be equal to listing price"
        );

        idToMarketItem[tokenId] = MarketItem(
            tokenId,
            payable(msg.sender),
            payable(address(this)),
            price,
            false,
            block.timestamp
        );
 
        _transfer(msg.sender, address(this), tokenId);
        emit MarketItemCreated(
            tokenId,
            msg.sender,
            address(this),
            price,
            false,
            block.timestamp
        );
    }

    /* allows someone to resell a token they have purchased */
    function resellToken(uint256 tokenId, uint256 price) public payable {
        require(
            idToMarketItem[tokenId].owner == msg.sender,
            "Only item owner can perform this operation"
        );
        require(
            msg.value == listingPrice,
            "Price must be equal to listing price"
        );
        idToMarketItem[tokenId].sold = false;
        idToMarketItem[tokenId].price = price;
        idToMarketItem[tokenId].seller = payable(msg.sender);
        idToMarketItem[tokenId].owner = payable(address(this));
        // Reset startTime for VRGDA when reselling
        idToMarketItem[tokenId].startTime = block.timestamp;
        _itemsSold.decrement();

        _transfer(msg.sender, address(this), tokenId);
    }

    /* Creates the sale of a marketplace item */
    /* Transfers ownership of the item, as well as funds between parties */
    /* Uses VRGDA pricing to calculate the current price based on time elapsed */
    function createMarketSale(uint256 tokenId) public payable {
        uint256 storedPrice = idToMarketItem[tokenId].price;
        // Calculate VRGDA price (current price based on time decay)
        uint256 vrgdaPrice = getVRGDAPrice(storedPrice, tokenId);
        require(
            msg.value == vrgdaPrice,
            "Please submit the current VRGDA price in order to complete the purchase"
        );
        idToMarketItem[tokenId].owner = payable(msg.sender);
        idToMarketItem[tokenId].sold = true;
        _itemsSold.increment();
        _transfer(address(this), msg.sender, tokenId);
        payable(owner).transfer(listingPrice);
        payable(idToMarketItem[tokenId].seller).transfer(msg.value);
        idToMarketItem[tokenId].seller = payable(address(0));
    }

    /* Returns all unsold market items */
    function fetchMarketItems() public view returns (MarketItem[] memory) {
        uint256 itemCount = _tokenIds.current();
        uint256 unsoldItemCount = _tokenIds.current() - _itemsSold.current();
        uint256 currentIndex = 0;

        MarketItem[] memory items = new MarketItem[](unsoldItemCount);
        for (uint256 i = 0; i < itemCount; i++) {
            if (idToMarketItem[i + 1].owner == address(this)) {
                uint256 currentId = i + 1;
                MarketItem storage currentItem = idToMarketItem[currentId];
                items[currentIndex] = currentItem;
                currentIndex += 1;
            }
        }
        return items;
    }

    /* Returns only items that a user has purchased */
    function fetchMyNFTs() public view returns (MarketItem[] memory) {
        uint256 totalItemCount = _tokenIds.current();
        uint256 itemCount = 0;
        uint256 currentIndex = 0;

        for (uint256 i = 0; i < totalItemCount; i++) {
            if (idToMarketItem[i + 1].owner == msg.sender) {
                itemCount += 1;
            }
        }

        MarketItem[] memory items = new MarketItem[](itemCount);
        for (uint256 i = 0; i < totalItemCount; i++) {
            if (idToMarketItem[i + 1].owner == msg.sender) {
                uint256 currentId = i + 1;
                MarketItem storage currentItem = idToMarketItem[currentId];
                items[currentIndex] = currentItem;
                currentIndex += 1;
            }
        }
        return items;
    }

    /* Returns only items a user has listed */
    function fetchItemsListed() public view returns (MarketItem[] memory) {
        uint256 totalItemCount = _tokenIds.current();
        uint256 itemCount = 0;
        uint256 currentIndex = 0;

        for (uint256 i = 0; i < totalItemCount; i++) {
            if (idToMarketItem[i + 1].seller == msg.sender) {
                itemCount += 1;
            }
        }

        MarketItem[] memory items = new MarketItem[](itemCount);
        for (uint256 i = 0; i < totalItemCount; i++) {
            if (idToMarketItem[i + 1].seller == msg.sender) {
                uint256 currentId = i + 1;
                MarketItem storage currentItem = idToMarketItem[currentId];
                items[currentIndex] = currentItem;
                currentIndex += 1;
            }
        }
        return items;
    }

    //Approves AuctionContract to sell the nft

    function approveNftAuction(
        uint256 tokenId,
        address auctionContract
    ) public {
        require(
            idToMarketItem[tokenId].owner == address(this),
            "Only the owner can approve this token for auction"
        );
        _approve(auctionContract, tokenId);
    }

    /* Creates the sale of a marketplace item */
    /* Transfers ownership of the item, as well as funds between parties */
    // This function is called during the auction of the nft
    function createAuctionMarketSale(uint256 tokenId) public payable {
        idToMarketItem[tokenId].owner = payable(msg.sender);
        idToMarketItem[tokenId].sold = true;
        _itemsSold.increment();
        idToMarketItem[tokenId].seller = payable(address(0));
    }

    function getVRGDAPrice(uint256 price, uint256 tokenId) public view returns (uint256) {
        uint256 timeElapsed = block.timestamp - idToMarketItem[tokenId].startTime;
        if (timeElapsed == 0) return price;
        uint256 decayFactor = calculateDecayFactor(timeElapsed);
        uint256 newPrice = (price * decayFactor) / 1e18;
        uint256 minPrice = (price * MIN_PRICE_FLOOR) / 1e18;
        return newPrice < minPrice ? minPrice : newPrice;
    }

    function calculateDecayFactor(uint256 timeElapsed) internal pure returns (uint256) {
        uint256 decayAmount = (DECAY_RATE_PER_SECOND * timeElapsed) / 1e18;
        if (decayAmount >= 1e18) return MIN_PRICE_FLOOR;
        uint256 decaySquared = (decayAmount * decayAmount) / 1e18;
        uint256 secondOrderTerm = decaySquared / 2;
        uint256 factor = 1e18;
        if (decayAmount <= factor) {
            factor = factor - decayAmount;
            if (secondOrderTerm <= factor) factor = factor + secondOrderTerm;
        } else {
            factor = MIN_PRICE_FLOOR;
        }
        return factor < MIN_PRICE_FLOOR ? MIN_PRICE_FLOOR : factor;
    }

    function getMarketItem(uint256 tokenId) public view returns (
        uint256 _tokenId,
        address payable _seller,
        address payable _owner,
        uint256 _price,
        bool _sold,
        uint256 _startTime
    ) {
        MarketItem memory item = idToMarketItem[tokenId];
        return (item.tokenId, item.seller, item.owner, item.price, item.sold, item.startTime);
    }

    function submitOffer(uint256 tokenId, uint256 offerPrice) public payable {
        MarketItem memory item = idToMarketItem[tokenId];
        require(item.tokenId > 0, "NFT does not exist");
        require(!item.sold, "NFT already sold");
        require(item.owner == address(this), "NFT not listed");
        require(item.seller != msg.sender, "Cannot offer own NFT");
        require(offerPrice > 0, "Price must be > 0");
        require(msg.value == offerPrice, "Value mismatch");
        _offerIds.increment();
        uint256 newOfferId = _offerIds.current();
        offers[newOfferId] = Offer(newOfferId, tokenId, payable(msg.sender), offerPrice, uint32(block.timestamp), true, false);
        tokenOffers[tokenId].push(newOfferId);
        userOffers[msg.sender].push(newOfferId);
        emit OfferSubmitted(newOfferId, tokenId, msg.sender, offerPrice, block.timestamp);
    }
    
    function acceptOffer(uint256 offerId) public {
        Offer storage offer = offers[offerId];
        require(offer.active && offer.offerId > 0, "Invalid offer");
        MarketItem storage item = idToMarketItem[offer.tokenId];
        require(!item.sold && item.seller == msg.sender, "Unauthorized");
        offer.accepted = true;
        offer.active = false;
        item.sold = true;
        item.owner = payable(offer.offerer);
        _itemsSold.increment();
        _transfer(address(this), offer.offerer, offer.tokenId);
        payable(item.seller).transfer(offer.offerPrice);
        _cancelAllOffersForToken(offer.tokenId, offerId);
        item.seller = payable(address(0));
        emit OfferAccepted(offerId, offer.tokenId, offer.offerer, offer.offerPrice);
    }
    
    function cancelOffer(uint256 offerId) public {
        Offer storage offer = offers[offerId];
        require(offer.active && offer.offerer == msg.sender, "Unauthorized");
        offer.active = false;
        payable(offer.offerer).transfer(offer.offerPrice);
        emit OfferCancelled(offerId, offer.tokenId, offer.offerer);
    }
    
    function getTokenOffers(uint256 tokenId) public view returns (Offer[] memory) {
        uint256[] memory offerIds = tokenOffers[tokenId];
        uint256 activeCount = 0;
        for (uint256 i = 0; i < offerIds.length; i++) {
            if (offers[offerIds[i]].active) activeCount++;
        }
        Offer[] memory activeOffers = new Offer[](activeCount);
        uint256 index = 0;
        for (uint256 i = 0; i < offerIds.length; i++) {
            if (offers[offerIds[i]].active) {
                activeOffers[index] = offers[offerIds[i]];
                index++;
            }
        }
        return activeOffers;
    }
    
    function getUserOffers(address user) public view returns (Offer[] memory) {
        uint256[] memory offerIds = userOffers[user];
        Offer[] memory userOfferList = new Offer[](offerIds.length);
        for (uint256 i = 0; i < offerIds.length; i++) {
            userOfferList[i] = offers[offerIds[i]];
        }
        return userOfferList;
    }
    
    function getOffer(uint256 offerId) public view returns (Offer memory) {
        return offers[offerId];
    }
    
    function getHighestOffer(uint256 tokenId) public view returns (Offer memory) {
        uint256[] memory offerIds = tokenOffers[tokenId];
        Offer memory highestOffer;
        uint256 highestPrice = 0;
        for (uint256 i = 0; i < offerIds.length; i++) {
            Offer memory currentOffer = offers[offerIds[i]];
            if (currentOffer.active && currentOffer.offerPrice > highestPrice) {
                highestPrice = currentOffer.offerPrice;
                highestOffer = currentOffer;
            }
        }
        return highestOffer;
    }
    
    function _cancelAllOffersForToken(uint256 tokenId, uint256 acceptedOfferId) internal {
        uint256[] memory offerIds = tokenOffers[tokenId];
        for (uint256 i = 0; i < offerIds.length; i++) {
            if (offerIds[i] != acceptedOfferId && offers[offerIds[i]].active) {
                offers[offerIds[i]].active = false;
                payable(offers[offerIds[i]].offerer).transfer(offers[offerIds[i]].offerPrice);
                emit OfferCancelled(offerIds[i], tokenId, offers[offerIds[i]].offerer);
            }
        }
    }
    
    function isValidOffer(uint256 offerId) public view returns (bool) {
        Offer memory offer = offers[offerId];
        if (!offer.active || offer.offerId == 0) return false;
        MarketItem memory item = idToMarketItem[offer.tokenId];
        return !item.sold && item.owner == address(this);
    }
}
