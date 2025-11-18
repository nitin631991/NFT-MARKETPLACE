import React, { useState, useEffect, createContext } from "react";
import { ethers } from "ethers";
import Web3Modal from "web3modal";
import axios from "axios";
import { useRouter } from "next/router";
import { create as ipfsHttpClient } from "ipfs-http-client";

// ==== CONTRACT IMPORTS ====
import {
  NFTMarketplaceAddress,
  NFTMarketplaceABI,
  transferFundsAddress,
  transferFundsABI,
  BiddingContractAddress,
  BiddingContractABI,
} from "./constants";

// ==== BACKEND API IMPORTS ====
import { getItems, addNftData, getNfts } from "../backend/api";

// ==== CONTEXT ====
export const NFTMarketplaceContext = createContext();

// ==== WEB3MODAL SETUP ====
let web3Modal;
if (typeof window !== "undefined") {
  web3Modal = new Web3Modal({
    cacheProvider: false,
    providerOptions: {},
  });
}

// ==== IPFS (Pinata/Infura) ====
const projectId = process.env.NEXT_PUBLIC_PROJECT_ID;
const projectSecretKey = process.env.NEXT_PUBLIC_SECRECT_KEY;
const auth = `Basic ${Buffer.from(`${projectId}:${projectSecretKey}`).toString(
  "base64"
)}`;

const client = ipfsHttpClient({
  host: "infura-ipfs.io",
  port: 5001,
  protocol: "https",
  headers: { authorization: auth },
});

// ==== CONNECT CONTRACT ====
const fetchContract = (signerOrProvider) =>
  new ethers.Contract(NFTMarketplaceAddress, NFTMarketplaceABI, signerOrProvider);

// ==== NETWORK HELPERS ====
const LOCAL_CHAIN_ID_DEC = 31337;
const LOCAL_CHAIN_ID_HEX = "0x7A69"; // 31337
const ensureLocalhostNetwork = async (provider) => {
  const network = await provider.getNetwork();
  if (network?.chainId === LOCAL_CHAIN_ID_DEC) return; 
  if (typeof window !== "undefined" && window.ethereum) {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: LOCAL_CHAIN_ID_HEX }],
      });
      return;
    } catch (switchError) {
      // If the chain hasn't been added to MetaMask, add it
      if (switchError?.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: LOCAL_CHAIN_ID_HEX,
                chainName: "Hardhat Localhost",
                rpcUrls: ["http://127.0.0.1:8545"],
                nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
              },
            ],
          });
          return;
        } catch (addError) {
          throw new Error("User rejected adding localhost network to MetaMask");
        }
      }
      throw new Error(`Wrong network: expected ${LOCAL_CHAIN_ID_DEC} (localhost), got ${network?.chainId}`);
    }
  }
  throw new Error(`Wrong network: expected ${LOCAL_CHAIN_ID_DEC} (localhost), got ${network?.chainId}`);
};

// ==== MAIN CONTEXT PROVIDER ====
export const NFTMarketplaceProvider = ({ children }) => {
  const router = useRouter();

  // ==== STATES ====
  const [currentAccount, setCurrentAccount] = useState(null);
  const [accountBalance, setAccountBalance] = useState("");
  const [error, setError] = useState("");
  const [openError, setOpenError] = useState(false);
  const [Allnftdata, setAllnftData] = useState([]);
  const [LikeIteam, setLikeIteam] = useState([]); 
  const [totalLikes, setTotalLikes] = useState([]);
  const [search, setSearch] = useState("");
  const [imgurl, setimgUrl] = useState("");
  const [StartingPrice, setStartingPrice] = useState("");
  const [transactionCount, setTransactionCount] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  // ==== WALLET CONNECTION ====
  const checkIfWalletConnected = async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      setError("Install MetaMask");
      setOpenError(true);
      return;
    }

    try { 
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      if (accounts.length > 0) {
        setCurrentAccount(accounts[0]);
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const balance = await provider.getBalance(accounts[0]);
        setAccountBalance(ethers.utils.formatEther(balance));
      } else {
        console.log("No account found");
      }
    } catch (err) {
      console.log("Wallet check failed:", err);
    }
  };

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setError("Install MetaMask");
        setOpenError(true);
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setCurrentAccount(accounts[0]);
    } catch (err) {
      console.log("Wallet connect error:", err);
    }
  };

  // ==== LIKES / BACKEND SYNC ====
  const fetchData = async () => {
    try {
      const res = await getItems();
      const items = res?.item || [];
      const totals = res?.totalLikes || [];
      setLikeIteam(Array.isArray(items) ? items : []);
      setTotalLikes(Array.isArray(totals) ? totals : []);
    } catch (e) {
      console.log("Failed to fetch likes:", e);
    }
  };

  // ==== SMART CONTRACT CONNECTION ====
  const connectingWithSmartContract = async () => {
  try {
    
    // initialize Web3Modal inside the function
    const web3Modal = new Web3Modal();
    const connection = await web3Modal.connect();
    const provider = new ethers.providers.Web3Provider(connection);
    // Attempt to switch to localhost
    await ensureLocalhostNetwork(provider);
    const signer = provider.getSigner();

    const contract = fetchContract(signer);
    console.log("✅ Connected to contract:", contract.address);
    return contract;
  } catch (error) {
    console.error("❌ Contract connection failed:", error);
    return null; // return null if failed
  }
};


  // ==== UPLOAD TO IPFS ====
  const uploadToIPFS = async (file) => {
    try {
      const url = "https://api.pinata.cloud/pinning/pinFileToIPFS";
      const JWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiI1NmExYjg0ZC0yNDY2LTQwZjgtYTBjOS01ZGVhZmZhMTY4MjUiLCJlbWFpbCI6ImJyaWplc2hzaGFybWE0Njk5QGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJwaW5fcG9saWN5Ijp7InJlZ2lvbnMiOlt7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6IkZSQTEifSx7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6Ik5ZQzEifV0sInZlcnNpb24iOjF9LCJtZmFfZW5hYmxlZCI6ZmFsc2UsInN0YXR1cyI6IkFDVElWRSJ9LCJhdXRoZW50aWNhdGlvblR5cGUiOiJzY29wZWRLZXkiLCJzY29wZWRLZXlLZXkiOiI3NDZkYTdhYjUwMTZjYTA3MTMwZSIsInNjb3BlZEtleVNlY3JldCI6IjdlODIwOWE4YjBhOGFhZjYxMWQ3M2Q4MTcwZjE1NmQ4ZTBiYTMxMzI3YzI3MDNiNzkyYzNhMjU5ZWY4YmY2ZDciLCJleHAiOjE3OTM2ODY3NDV9.dADpLi4ocTkGMxE6tgu91IRR31GI3Z23UwvYkSem9KI';
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${JWT}`,
        },
      });

      const ipfsHash = response.data.IpfsHash;
      const ipfsUrl = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
      setimgUrl(ipfsUrl);
      return ipfsUrl;
    } catch (error) { 
      console.error("Error uploading image:", error);
      setError("Error while uploading image");
      setOpenError(true);
    }
  };

  // ==== CREATE NFT ====
  const createNFT = async (name, price, image, description, router, category) => {
    if (!name || !description || !price || !image || !category) {
      setError("All fields are required");
      setOpenError(true);
      return;
    }

    try {
      await createSale(image, price, false, null, name, description, category);
      router.push(`/searchPage?image=true&video=true&music=true`);
    } catch (error) {
      setError("Error while creating NFT");
      setOpenError(true);
    }
  };

  // ==== CREATE SALE ====
const createSale = async (
  url,
  formInputPrice,
  isReselling,
  id,
  name,
  description,
  category
) => {
  try {
    const contract = await connectingWithSmartContract();
    debugger;
    if (!contract) {
      console.error("❌ Contract is undefined — cannot create sale.");
      return;
    }

    const price = ethers.utils.parseUnits(formInputPrice, "ether");
    const listingPrice = await contract.getListingPrice();

    let transaction;
    let newTokenId;

    if (!isReselling) {
      transaction = await contract.createToken(url, price, {
        value: listingPrice.toString(),
      });
      const receipt = await transaction.wait();
      newTokenId = receipt.events[0].args.tokenId.toString();
    } else {
      transaction = await contract.resellToken(id, price, {
        value: listingPrice.toString(),
      });
      await transaction.wait();
    }

    if (newTokenId) {
      const nftData = {
        name,
        newTokenId,
        description,
        price: price.toString(),
        category,
      };
      await addNftData(nftData);
    }
  } catch (error) {
    console.error("❌ Error creating sale:", error);
    setError("Error while creating sale");
    setOpenError(true);
  }
};

 
  // ==== FETCH NFTS ====
  const fetchNFTs = async () => {
    try {
      const connection = await web3Modal.connect();
      const provider = new ethers.providers.Web3Provider(connection);
      // Attempt to switch to localhost
      await ensureLocalhostNetwork(provider);
      // Ensure contract is deployed on the connected network
      const code = await provider.getCode(NFTMarketplaceAddress);
      if (code === "0x") {
        throw new Error("NFTMarketplace is not deployed on the connected network");
      }
      const contract = fetchContract(provider); 
      const data = await contract.fetchMarketItems();

      const items = await Promise.all(
        data.map(async ({ tokenId, seller, owner, price: unformattedPrice }) => {
          const tokenURI = await contract.tokenURI(tokenId);
          const {
            data: { image, name, description },
          } = await axios.get(tokenURI);

          const price = ethers.utils.formatUnits(unformattedPrice.toString(), "ether");
          const response = await axios.head(tokenURI);
          const filetype = response.headers["content-type"];

          return {
            price,
            tokenId: tokenId.toNumber(),
            seller,
            owner,
            image,
            name,
            description,
            tokenURI,
            filetype,
          };
        })
      );

      return items || [];
    } catch (error) {
      console.log("Error fetching NFTs:", error);
      throw error;
    }
  };

  // ==== BUY NFT ====
  const buyNFT = async (nft) => {
    try {
      const contract = await connectingWithSmartContract();
      if (!contract) {
        console.error("❌ Contract is undefined — cannot buy NFT.");
        return;
      }

      // Get the current VRGDA price from the contract (most up-to-date)
      // First, get the original price from the market item
      const connection = await web3Modal.connect();
      const provider = new ethers.providers.Web3Provider(connection);
      await ensureLocalhostNetwork(provider);
      const readContract = fetchContract(provider);
      
      const marketItem = await readContract.getMarketItem(parseInt(nft.tokenId));
      const originalPrice = marketItem._price;
      
      // Get the current VRGDA price
      const currentVRGDAPrice = await readContract.getVRGDAPrice(originalPrice, parseInt(nft.tokenId));
      
      console.log("Original price:", ethers.utils.formatUnits(originalPrice.toString(), "ether"), "ETH");
      console.log("Current VRGDA price:", ethers.utils.formatUnits(currentVRGDAPrice.toString(), "ether"), "ETH");
      
      // Use the current VRGDA price for the purchase
      const transaction = await contract.createMarketSale(parseInt(nft.tokenId), {
        value: currentVRGDAPrice,
        gasLimit: 500000, // Add explicit gas limit
      });
      
      // Wait for transaction to be mined
      const receipt = await transaction.wait();
      console.log("Purchase transaction confirmed:", receipt);
      
      // Small delay to ensure blockchain state is fully updated
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Redirect to author page where owned NFTs will be displayed
      router.push("/author");
    } catch (error) {
      console.error("Error while buying NFT:", error);
      
      // Parse error message for better user feedback
      let errorMessage = "Error while buying NFT";
      if (error.message) {
        if (error.message.includes("Please submit the current VRGDA price")) {
          errorMessage = "Price mismatch: The VRGDA price has changed. Please refresh and try again.";
        } else if (error.message.includes("reverted")) {
          errorMessage = "Transaction failed: " + error.message;
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      setOpenError(true);
    }
  };

  // ==== GET VRGDA PRICE ====
  const getVRGDAPrice = async (price, tokenId) => {
    try {
      // For view functions, we only need a provider, not a signer
      const connection = await web3Modal.connect();
      const provider = new ethers.providers.Web3Provider(connection);
      await ensureLocalhostNetwork(provider);
      const contract = fetchContract(provider);
      
      // Parse the price to wei (assuming price is in ether)
      const priceInWei = ethers.utils.parseUnits(price.toString(), "ether");
      
      // Call the contract method
      const vrgdaPrice = await contract.getVRGDAPrice(priceInWei, tokenId);
      
      // Convert back to ether format and return
      return ethers.utils.formatUnits(vrgdaPrice.toString(), "ether");
    } catch (error) {
      console.error("Error getting VRGDA price:", error);
      setError("Error while getting VRGDA price");
      setOpenError(true);
      throw error;
    }
  };

  // ==== GET MARKET ITEM DETAILS ====
  const getMarketItem = async (tokenId) => {
    try {
      const connection = await web3Modal.connect();
      const provider = new ethers.providers.Web3Provider(connection);
      await ensureLocalhostNetwork(provider);
      const contract = fetchContract(provider);
      
      // Call the contract method to get market item details
      const item = await contract.getMarketItem(tokenId);
      
      return {
        tokenId: item._tokenId.toNumber(),
        seller: item._seller,
        owner: item._owner,
        price: ethers.utils.formatUnits(item._price.toString(), "ether"),
        sold: item._sold,
        startTime: item._startTime.toNumber(), // Unix timestamp
      };
    } catch (error) {
      console.error("Error getting market item:", error);
      setError("Error while getting market item details");
      setOpenError(true);
      throw error;
    }
  };

  // ==== OFFER FUNCTIONALITY ====
  
  // Submit an offer for an NFT
  const submitOffer = async (tokenId, offerPrice) => {
    try {
      const contract = await connectingWithSmartContract();
      if (!contract) {
        console.error("❌ Contract is undefined — cannot submit offer.");
        return;
      }

      // Validate market item before submitting offer
      try {
        const marketItem = await getMarketItem(tokenId);
        
        // Check if market item exists (tokenId should be > 0)
        if (!marketItem.tokenId || marketItem.tokenId === 0) {
          throw new Error("NFT does not exist in the marketplace");
        }
        
        // Check if NFT is sold
        if (marketItem.sold) {
          throw new Error("This NFT has already been sold");
        }
        
        // Check if NFT is listed (owner should be marketplace address)
        const connection = await web3Modal.connect();
        const provider = new ethers.providers.Web3Provider(connection);
        await ensureLocalhostNetwork(provider);
        const readContract = fetchContract(provider);
        const marketplaceAddress = readContract.address;
        
        // Check if owner is marketplace (means it's listed)
        if (marketItem.owner && marketItem.owner.toLowerCase() !== marketplaceAddress.toLowerCase()) {
          throw new Error("This NFT is not currently listed for sale");
        }
        
        // Check if user is the seller
        if (marketItem.seller && marketItem.seller.toLowerCase() === currentAccount?.toLowerCase()) {
          throw new Error("You cannot make an offer on your own NFT");
        }
      } catch (validationError) {
        console.error("Validation error:", validationError);
        setError(validationError.message || "Cannot submit offer: NFT is not available");
        setOpenError(true);
        throw validationError;
      }

      // Convert offer price to wei
      const priceInWei = ethers.utils.parseUnits(offerPrice.toString(), "ether");
      
      // Submit the offer (price must be sent with transaction)
      const transaction = await contract.submitOffer(tokenId, priceInWei, {
        value: priceInWei,
        gasLimit: 500000, // Add explicit gas limit
      });
      
      // Wait for transaction to be mined
      const receipt = await transaction.wait();
      console.log("Offer submitted:", receipt);
      
      return receipt;
    } catch (error) {
      console.error("Error submitting offer:", error);
      
      // Parse error message for better user feedback
      let errorMessage = "Error while submitting offer";
      if (error.message) {
        if (error.message.includes("Invalid offer")) {
          errorMessage = "Cannot submit offer: NFT may be sold, not listed, or you are the seller";
        } else if (error.message.includes("Invalid price")) {
          errorMessage = "Invalid offer price: Please check the amount";
        } else if (error.message.includes("already been sold")) {
          errorMessage = error.message;
        } else if (error.message.includes("not currently listed")) {
          errorMessage = error.message;
        } else if (error.message.includes("cannot make an offer on your own")) {
          errorMessage = error.message;
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      setOpenError(true);
      throw error;
    }
  };

  // Accept an offer
  const acceptOffer = async (offerId) => {
    try {
      const contract = await connectingWithSmartContract();
      if (!contract) {
        console.error("❌ Contract is undefined — cannot accept offer.");
        return;
      }

      const transaction = await contract.acceptOffer(offerId);
      const receipt = await transaction.wait();
      console.log("Offer accepted:", receipt);
      
      // Small delay to ensure blockchain state is updated
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      return receipt;
    } catch (error) {
      console.error("Error accepting offer:", error);
      setError("Error while accepting offer");
      setOpenError(true);
      throw error;
    }
  };

  // Cancel an offer
  const cancelOffer = async (offerId) => {
    try {
      const contract = await connectingWithSmartContract();
      if (!contract) {
        console.error("❌ Contract is undefined — cannot cancel offer.");
        return;
      }

      const transaction = await contract.cancelOffer(offerId);
      const receipt = await transaction.wait();
      console.log("Offer cancelled:", receipt);
      
      return receipt;
    } catch (error) {
      console.error("Error cancelling offer:", error);
      setError("Error while cancelling offer");
      setOpenError(true);
      throw error;
    }
  };

  // Get all offers for a token
  const getTokenOffers = async (tokenId) => {
    try {
      const connection = await web3Modal.connect();
      const provider = new ethers.providers.Web3Provider(connection);
      await ensureLocalhostNetwork(provider);
      const contract = fetchContract(provider);
      
      const offers = await contract.getTokenOffers(tokenId);
      
      // Format offers for frontend
      return offers.map(offer => ({
        offerId: offer.offerId.toNumber(),
        tokenId: offer.tokenId.toNumber(),
        offerer: offer.offerer,
        offerPrice: ethers.utils.formatUnits(offer.offerPrice.toString(), "ether"),
        timestamp: offer.timestamp.toNumber(),
        active: offer.active,
        accepted: offer.accepted,
      }));
    } catch (error) {
      console.error("Error getting token offers:", error);
      setError("Error while getting token offers");
      setOpenError(true);
      throw error;
    }
  };

  // Get all offers made by a user
  const getUserOffers = async (userAddress) => {
    try {
      const connection = await web3Modal.connect();
      const provider = new ethers.providers.Web3Provider(connection);
      await ensureLocalhostNetwork(provider);
      const contract = fetchContract(provider);
      
      const offers = await contract.getUserOffers(userAddress);
      
      // Format offers for frontend
      return offers.map(offer => ({
        offerId: offer.offerId.toNumber(),
        tokenId: offer.tokenId.toNumber(),
        offerer: offer.offerer,
        offerPrice: ethers.utils.formatUnits(offer.offerPrice.toString(), "ether"),
        timestamp: offer.timestamp.toNumber(),
        active: offer.active,
        accepted: offer.accepted,
      }));
    } catch (error) {
      console.error("Error getting user offers:", error);
      setError("Error while getting user offers");
      setOpenError(true);
      throw error;
    }
  };

  // Get the highest offer for a token
  const getHighestOffer = async (tokenId) => {
    try {
      const connection = await web3Modal.connect();
      const provider = new ethers.providers.Web3Provider(connection);
      await ensureLocalhostNetwork(provider);
      const contract = fetchContract(provider);
      
      const offer = await contract.getHighestOffer(tokenId);
      
      // Check if offer exists (offerId > 0)
      if (offer.offerId.toNumber() === 0) {
        return null;
      }
      
      return {
        offerId: offer.offerId.toNumber(),
        tokenId: offer.tokenId.toNumber(),
        offerer: offer.offerer,
        offerPrice: ethers.utils.formatUnits(offer.offerPrice.toString(), "ether"),
        timestamp: offer.timestamp.toNumber(),
        active: offer.active,
        accepted: offer.accepted,
      };
    } catch (error) {
      console.error("Error getting highest offer:", error);
      setError("Error while getting highest offer");
      setOpenError(true);
      throw error;
    }
  };

  // ==== FETCH MY NFTS OR LISTED NFTS ====
  const fetchMyNFTsOrListedNFTs = async (methodName) => {
    try {
      const connection = await web3Modal.connect();
      const provider = new ethers.providers.Web3Provider(connection);
      await ensureLocalhostNetwork(provider);
      
      // Ensure contract is deployed on the connected network
      const code = await provider.getCode(NFTMarketplaceAddress);
      if (code === "0x") {
        throw new Error("NFTMarketplace is not deployed on the connected network");
      }
      
      const contract = fetchContract(provider);
      
      // Call the appropriate method based on the parameter
      let data;
      if (methodName === "fetchMyNFTs") {
        data = await contract.fetchMyNFTs();
      } else if (methodName === "fetchItemsListed") {
        data = await contract.fetchItemsListed();
      } else {
        throw new Error(`Unknown method: ${methodName}`);
      }

      const items = await Promise.all(
        data.map(async ({ tokenId, seller, owner, price: unformattedPrice }) => {
          const tokenURI = await contract.tokenURI(tokenId);
          const {
            data: { image, name, description },
          } = await axios.get(tokenURI);

          const price = ethers.utils.formatUnits(unformattedPrice.toString(), "ether");
          const response = await axios.head(tokenURI);
          const filetype = response.headers["content-type"];

          return {
            price,
            tokenId: tokenId.toNumber(),
            seller,
            owner,
            image,
            name,
            description,
            tokenURI,
            filetype,
          };
        })
      );

      return items || [];
    } catch (error) {
      console.log("Error fetching NFTs:", error);
      throw error;
    }
  };

  // ==== ON LOAD ====
  useEffect(() => {
    checkIfWalletConnected();
    // initial fetch for likes and totals
    fetchData();
  }, []);

  // ==== CONTEXT VALUE ====
  return (
    <NFTMarketplaceContext.Provider
      value={{
        connectWallet,
        checkIfWalletConnected,
        uploadToIPFS,
        createNFT,
        fetchNFTs,
        buyNFT,
        getVRGDAPrice,
        getMarketItem,
        fetchMyNFTsOrListedNFTs,
        submitOffer,
        acceptOffer,
        cancelOffer,
        getTokenOffers,
        getUserOffers,
        getHighestOffer,
        currentAccount,
        accountBalance,
        error,
        openError,
        setOpenError,
        LikeIteam,
        totalLikes,
        fetchData,
      }}
    >
      {children}
    </NFTMarketplaceContext.Provider>
  );
};
