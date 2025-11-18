import React, { useEffect, useState, useContext } from "react";

//INTRNAL IMPORT
import Style from "../styles/searchPage.module.css";
import { Slider, Brand, Loader } from "../components/componentsindex";
import { SearchBar } from "../SearchPage/searchBarIndex";
import { Filter } from "../components/componentsindex";

import { NFTCardTwo, Banner } from "../collectionPage/collectionIndex";
import images from "../img";
import { useRouter } from 'next/router';

//SMART CONTRACT IMPORT
import { NFTMarketplaceContext } from "../Context/NFTMarketplaceContext";

const searchPage = () => {
  const { fetchNFTs, setError, currentAccount } = useContext(
    NFTMarketplaceContext
  );
  const [nfts, setNfts] = useState([]);
  const [nftsCopy, setNftsCopy] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const items = await fetchNFTs();
        const safeItems = items || [];
        setNfts(safeItems.slice().reverse());
        setNftsCopy(safeItems);
      } catch (error) {
        setError && setError("Please reload the browser");
      }
    };
    load();
  }, [fetchNFTs, setError]);

  const onHandleSearch = (value) => {
    // const filteredNFTS = nfts.filter(({ name }) =>
    //   name.toLowerCase().includes(value.toLowerCase())
    // );

    // if (filteredNFTS.length === 0) {
    //   setNfts(nftsCopy);
    // } else {
    //   setNfts(filteredNFTS);
    // }
  };

  const onClearSearch = () => {
    if (nfts.length && nftsCopy.length) {
      setNfts(nftsCopy);
    }
  };
  const router = useRouter();
  const { query, isReady } = router;

  // Safely read query parameters after router is ready
  const image = isReady ? (typeof query.image === "string" ? query.image : "true") : "true";
  const video = isReady ? (typeof query.video === "string" ? query.video : "false") : "false";
  const music = isReady ? (typeof query.music === "string" ? query.music : "true") : "true";
  const category = isReady ? (typeof query.category === "string" ? query.category : null) : null;


  // const collectionArray = [
  //   images.nft_image_1,
  //   images.nft_image_2,
  //   images.nft_image_3,
  //   images.nft_image_1,
  //   images.nft_image_2,
  //   images.nft_image_3,
  //   images.nft_image_1,
  //   images.nft_image_2,
  // ];
  return (
    <div className={Style.searchPage}>
      <Banner bannerImage={images.creatorbackground2} />
      <SearchBar
        onHandleSearch={onHandleSearch}
        onClearSearch={onClearSearch}
      />
      <Filter />
      {nfts.length == 0 ? (
        <Loader />
      ) : (
        <NFTCardTwo
          NFTData={nfts}
          music={music}
          video={video}
          image={image}
          category={category}
        />
      )}
      <Slider NFTData={nfts} />
      {/* <Brand /> */}
    </div>
  );
};

export default searchPage;
