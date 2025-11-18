///0x5FbDB2315678afecb367f032d93F642f64180aa3
//0x5FbDB2315678afecb367f032d93F642f64180aa3

import nftMarketplace from "./NFTMarketplace.json";
import transferFunds from "./TransferFunds.json";
import biddingcontract from "./NftAuction.json";

//NFT MARKETPLACE
export const NFTMarketplaceAddress =
  "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const NFTMarketplaceABI = nftMarketplace.abi;

//TRANSFER FUNDS 
export const transferFundsAddress =
  "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9";
export const transferFundsABI = transferFunds.abi;

export const BiddingContractAddress =
  "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
export const BiddingContractABI = biddingcontract.abi;
