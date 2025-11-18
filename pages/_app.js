import "../styles/globals.css";
import React, { useEffect } from "react";

// INTERNAL IMPORT
import { NavBar, Footer } from "../components/componentsindex";
import { NFTMarketplaceProvider } from "../Context/NFTMarketplaceContext";
const MyApp = ({ Component, pageProps }) => (
  < React.StrictMode >
    <NFTMarketplaceProvider>
      <NavBar />
      <Component {...pageProps} />
      <Footer />
    </NFTMarketplaceProvider>
  </React.StrictMode >
);

export default MyApp;
