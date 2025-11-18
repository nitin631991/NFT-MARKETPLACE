import React, { useEffect, useState, useContext } from "react";
import { useRouter } from "next/router";

//INTERNAL IMPORT
import { Button, Category, Brand } from "../components/componentsindex";
import NFTDetailsPage from "../NFTDetailsPage/NFTDetailsPage";

//IMPORT SMART CONTRACT DATA
import { NFTMarketplaceContext } from "../Context/NFTMarketplaceContext";
const NFTDetails = () => {
  const { currentAccount } = useContext(NFTMarketplaceContext);

  const [nft, setNft] = useState({
    image: "",
    tokenId: "",
    name: "",
    owner: "",
    price: "",
    seller: "",
    description: "",
    tokenURI: "",
    filetype: "",
  });

  const router = useRouter();
  useEffect(() => {
    if (!router.isReady) return;
    // Set all query parameters including the new ones
    setNft({
      image: router.query.image || "",
      tokenId: router.query.tokenId || "",
      name: router.query.name || "",
      owner: router.query.owner || "",
      price: router.query.price || "",
      seller: router.query.seller || "",
      description: router.query.description || "",
      tokenURI: router.query.tokenURI || "",
      filetype: router.query.filetype || "",
    });
  }, [router.isReady, router.query]);

  return (
    <div>
      <NFTDetailsPage nft={nft} />
      {/* <Category /> */}
      {/* <Brand /> */}
    </div>
  );
};

export default NFTDetails;
