const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NFTMarketplace", function () {
    let NFTMarketplace, nftMarketplace, owner, seller, buyer;
    let tokenId;

    beforeEach(async function () {
        // Get the contract factories and accounts
        [owner, seller, buyer] = await ethers.getSigners();

        NFTMarketplace = await ethers.getContractFactory("NFTMarketplace");
        nftMarketplace = await NFTMarketplace.deploy();
        await nftMarketplace.deployed();
    });

    // it("should deploy the contract", async function () {
    //     expect(nftMarketplace.address).to.be.properAddress;
    // });

    // it("should mint and list an NFT", async function () {
    //     const tokenURI = "https://example.com/metadata";
    //     const price = ethers.utils.parseEther("1");

    //     const tx = await nftMarketplace.connect(seller).createToken(tokenURI, price, { value: await nftMarketplace.getListingPrice() });
    //     const receipt = await tx.wait();

    //     tokenId = receipt.events[0].args.tokenId;

    //     const marketItem = await nftMarketplace.idToMarketItem(tokenId);
    //     expect(marketItem.tokenId).to.equal(tokenId);
    //     expect(marketItem.seller).to.equal(seller.address);
    //     expect(marketItem.price).to.equal(price);
    //     expect(marketItem.owner).to.equal(nftMarketplace.address);
    // });

    // it("should allow a buyer to purchase an NFT", async function () {
    //     const price = ethers.utils.parseEther("1");
    //     const tx = await nftMarketplace.connect(seller).createToken("https://example.com/metadata", price, { value: await nftMarketplace.getListingPrice() });
    //     const receipt = await tx.wait();

    //     const tokenId = receipt.events[0].args.tokenId;

    //     await nftMarketplace.connect(buyer).createMarketSale(tokenId, { value: price });

    //     const marketItem = await nftMarketplace.idToMarketItem(tokenId);
    //     expect(marketItem.owner).to.equal(buyer.address);
    //     expect(marketItem.sold).to.equal(true);
    // });

    // it("should allow reselling an NFT", async function () {
    //     const price = ethers.utils.parseEther("1");
    //     const tx = await nftMarketplace.connect(seller).createToken("https://example.com/metadata", price, { value: await nftMarketplace.getListingPrice() });
    //     const receipt = await tx.wait();

    //     const tokenId = receipt.events[0].args.tokenId;

    //     await nftMarketplace.connect(buyer).createMarketSale(tokenId, { value: price });

    //     const newPrice = ethers.utils.parseEther("2");
    //     await nftMarketplace.connect(buyer).resellToken(tokenId, newPrice, { value: await nftMarketplace.getListingPrice() });

    //     const marketItem = await nftMarketplace.idToMarketItem(tokenId);
    //     expect(marketItem.seller).to.equal(buyer.address);
    //     expect(marketItem.price).to.equal(newPrice);
    //     expect(marketItem.owner).to.equal(nftMarketplace.address);
    // });

    // it("should fetch unsold market items", async function () {
    //     const price = ethers.utils.parseEther("1");
    //     await nftMarketplace.connect(seller).createToken("https://example.com/metadata", price, { value: await nftMarketplace.getListingPrice() });

    //     const items = await nftMarketplace.fetchMarketItems();
    //     expect(items.length).to.equal(1);
    // });

    // it("should fetch NFTs owned by a user", async function () {
    //     const price = ethers.utils.parseEther("1");
    //     const tx = await nftMarketplace.connect(seller).createToken("https://example.com/metadata", price, { value: await nftMarketplace.getListingPrice() });
    //     const receipt = await tx.wait();

    //     const tokenId = receipt.events[0].args.tokenId;

    //     await nftMarketplace.connect(buyer).createMarketSale(tokenId, { value: price });

    //     const items = await nftMarketplace.connect(buyer).fetchMyNFTs();
    //     expect(items.length).to.equal(1);
    //     expect(items[0].tokenId).to.equal(tokenId);
    // });

    // it("should fetch items listed by a user", async function () {
    //     const price = ethers.utils.parseEther("1");
    //     await nftMarketplace.connect(seller).createToken("https://example.com/metadata", price, { value: await nftMarketplace.getListingPrice() });

    //     const items = await nftMarketplace.connect(seller).fetchItemsListed();
    //     expect(items.length).to.equal(1);
    // });

    // it("should approve auction for an NFT", async function () {
    //     const price = ethers.utils.parseEther("1");
    //     const tx = await nftMarketplace.connect(seller).createToken("https://example.com/metadata", price, { value: await nftMarketplace.getListingPrice() });
    //     const receipt = await tx.wait();

    //     const tokenId = receipt.events[0].args.tokenId;

    //     await nftMarketplace.connect(seller).approveNftAuction(tokenId, owner.address);
    //     const approvedAddress = await nftMarketplace.getApproved(tokenId);
    //     expect(approvedAddress).to.equal(owner.address);
    // });
    it("should calculate VRGDA price", async function () {
        const price = ethers.utils.parseEther("13");
        const decayPrice = await nftMarketplace.getVRGDAPrice(price, 2);

        const decayPriceString = decayPrice.toString();

        console.log("Decay Price (String):", decayPriceString);

        expect(decayPriceString).to.be.a('string');
        const parsedPrice = parseFloat(decayPriceString);
        console.log("Parsed Decay Price:", parsedPrice);

        expect(parsedPrice).to.be.a('number');
    });

});
