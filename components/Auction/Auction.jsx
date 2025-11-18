import React, { useState } from "react";

const Auction = ({ nft }) => {
    console.log("Auction", nft);
    const [startingPrice, setStartingPrice] = useState("");
    const [discountRate, setDiscountRate] = useState("");
    const [nftAddress, setNftAddress] = useState("");
    const [nftId, setNftId] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // Validate inputs if needed
            if (!startingPrice || !discountRate || !nftAddress || !nftId) {
                alert("Please fill all the fields");
                return;
            }

            // Call the provided function with the input values
            await initializeAuction(
                startingPrice,
                discountRate,
                nftAddress,
                nftId
            );
        } catch (error) {
            console.error("Error initializing auction:", error);
        }
    };

    return (
        <div>
            <h2>Initialize NFT Auction</h2>
            <form onSubmit={handleSubmit}>
                <div>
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
                <div>
                    <label>Discount Rate (ETH/sec):</label>
                    <input
                        type="number"
                        step="0.01"
                        placeholder="Discount Rate in ETH/sec"
                        value={discountRate}
                        onChange={(e) => setDiscountRate(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label>NFT Contract Address:</label>
                    <input
                        type="text"
                        placeholder="NFT Contract Address"
                        value={nftAddress}
                        onChange={(e) => setNftAddress(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label>NFT ID:</label>
                    <input
                        type="number"
                        placeholder="NFT Token ID"
                        value={nftId}
                        onChange={(e) => setNftId(e.target.value)}
                        required
                    />
                </div>
                <button type="submit">Initialize Auction</button>
            </form>
        </div>
    );
};

export default Auction;
