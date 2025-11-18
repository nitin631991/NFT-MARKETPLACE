const hre = require("hardhat");

async function main() {
  const NFTMarketplace = await hre.ethers.getContractFactory("NFTMarketplace");
  // Increase gas limit for larger contracts
  const nftMarketplace = await NFTMarketplace.deploy({
    gasLimit: 5000000
  });

  await nftMarketplace.deployed();
  console.log(` deployed contract Address ${nftMarketplace.address}`);

  // //TRANSFER FUNDS
  // const TransferFunds = await hre.ethers.getContractFactory("TransferFunds");
  // const transferFunds = await TransferFunds.deploy();

  // await transferFunds.deployed();

  // console.log(` deployed contract Address ${transferFunds.address}`);

  // Bidding Contract

  const BiddingContract = await hre.ethers.getContractFactory("NftAuction");
  const biddingcontract = await BiddingContract.deploy();
  await biddingcontract.deployed();

  console.log(`deployed BiddingContract contract Address ${biddingcontract.address}`);


}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
