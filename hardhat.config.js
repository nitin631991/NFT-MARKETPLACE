// require("@nomicfoundation/hardhat-toolbox");

// const NEXT_PUBLIC_POLYGON_MUMBAI_RPC = "YOUR RPC URL";
// const NEXT_PUBLIC_PRIVATE_KEY = "PRIVATE KEY";
// /** @type import('hardhat/config').HardhatUserConfig */

// module.exports = {
//   solidity: "0.8.17",
//   defaultNetwork: "matic",
//   networks: {
//     hardhat: {},
//     polygon_mumbai: {
//       url: NEXT_PUBLIC_POLYGON_MUMBAI_RPC,
//       accounts: [`0x${NEXT_PUBLIC_PRIVATE_KEY}`],
//     },
//   },

//   //   // fuji: {
//   //   //   url: `Your URL`,
//   //   //   accounts: [
//   //   //     `0x${"Your Account"}`,
//   //   //   ],
//   //   // },
//   // },
// };


require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.17",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  defaultNetwork: "localhost",
  networks: {
    hardhat: {}, // Default Hardhat network
    localhost: {
      url: "http://127.0.0.1:8545", // Localhost RPC URL
    },
  },
};
