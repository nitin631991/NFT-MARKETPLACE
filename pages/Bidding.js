import React, { useEffect, useState, useContext } from "react";
import { useRouter } from "next/router";

//INTERNAL IMPORT
import { Button, Category, Brand } from "../components/componentsindex";
import NFTDetailsPage from "../NFTDetailsPage/NFTDetailsPage";
import { NFTMarketplaceAddress } from "../Context/constants";

//IMPORT SMART CONTRACT DATA
import { NFTMarketplaceContext } from "../Context/NFTMarketplaceContext";
const Bidding = () => {
  const { currentAccount, initializeAuction } = useContext(NFTMarketplaceContext);

  const [nft, setNft] = useState({
    image: "",
    tokenId: "",
    name: "",
    owner: "",
    price: "",
    seller: "",
    tokenURI: ""
  });

  const [startingPrice, setStartingPrice] = useState(0);
  const [discountRate, setDiscountRate] = useState(0);
  const [nftAddress, setNftAddress] = useState("");
  const [nftId, setNftId] = useState(0);

  const router = useRouter();
  useEffect(() => {
    setNftAddress(NFTMarketplaceAddress);
    if (!router.isReady) return;
    setNft(router.query);
  }, [router.isReady]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Validate inputs if needed
      if (!startingPrice || !discountRate) {
        alert("Please fill all the fields");
        return;
      }

      // Call the provided function with the input values
      await initializeAuction(
        startingPrice,
        discountRate,
        nftAddress,
        parseInt(nft.tokenId),
        nft
      );

    } catch (error) {
      console.error("Error initializing auction:", error);
    }
  };



  return (
    <div className="mainContent">
      <div className="mainContentContainer">
        <h2 className="mainTitle">Initialize NFT Auction</h2>
        <form onSubmit={handleSubmit}>
          <div className="inputField">
            <label>Starting Price (ETH):</label>
            <input
              type="number"
              step="0.01"
              placeholder="Starting Price in ETH"
              value={startingPrice}
              onChange={(e) => setStartingPrice(e.target.value)}
              required
            />
          </div>
          <div className="inputField">
            <label>Discount Rate (WEI/sec):</label>
            <input
              type="number"
              step="0.01"
              placeholder="Discount Rate in ETH/sec"
              value={discountRate}
              onChange={(e) => setDiscountRate(e.target.value)}
              required
            />
          </div>
          <div className="inputField">
            <label>NFT Contract Address:  <span>{NFTMarketplaceAddress}</span></label>

          </div>
          <div className="inputField">
            <label>NFT ID:  <span>{nft.tokenId}</span></label>

          </div>
          <div className="inputField">
            <button type="submit">Initialize Auction</button>
          </div>
        </form>
      </div>
    </div>

  );
};

export default Bidding;
