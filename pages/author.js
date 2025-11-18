import React, { useState, useEffect, useContext } from "react";
import { useRouter } from "next/router";

//INTERNAL IMPORT
import Style from "../styles/author.module.css";
import { Banner, NFTCardTwo } from "../collectionPage/collectionIndex";
import { Brand, Title } from "../components/componentsindex";
import FollowerTabCard from "../components/FollowerTab/FollowerTabCard/FollowerTabCard";
import images from "../img";
import {
  AuthorProfileCard,
  AuthorTaps,
  AuthorNFTCardBox,
} from "../authorPage/componentIndex";

//IMPORT SMART CONTRACT DATA
import { NFTMarketplaceContext } from "../Context/NFTMarketplaceContext";

const author = () => {
  const followerArray = [
    {
      background: images.creatorbackground1,
      user: images.user1,
      seller: "7d64gf748849j47fy488444",
    },
    {
      background: images.creatorbackground2,
      user: images.user2,
      seller: "7d64gf748849j47fy488444",
    },
    {
      background: images.creatorbackground3,
      user: images.user3,
      seller: "7d64gf748849j47fy488444",
    },
    {
      background: images.creatorbackground4,
      user: images.user4,
      seller: "7d64gf748849j47fy488444",
    },
    {
      background: images.creatorbackground5,
      user: images.user5,
      seller: "7d64gf748849j47fy488444",
    },
    {
      background: images.creatorbackground6,
      user: images.user6,
      seller: "7d64gf748849j47fy488444",
    },
  ];

  const [collectiables, setCollectiables] = useState(true);
  const [created, setCreated] = useState(false);
  const [like, setLike] = useState(false);
  const [follower, setFollower] = useState(false);
  const [following, setFollowing] = useState(false);

  //IMPORT SMART CONTRACT DATA
  const { fetchMyNFTsOrListedNFTs, currentAccount } = useContext(
    NFTMarketplaceContext
  );

  const [nfts, setNfts] = useState([]);
  const [myNFTs, setMyNFTs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Fetch listed NFTs when component mounts or dependencies change
  useEffect(() => {
    if (!fetchMyNFTsOrListedNFTs || !currentAccount) return;
    
    const loadListedNFTs = async () => {
      try {
        setIsLoading(true);
        const items = await fetchMyNFTsOrListedNFTs("fetchItemsListed");
        setNfts(items || []);
        console.log("Listed NFTs:", items);
      } catch (error) {
        console.error("Error fetching listed NFTs:", error);
        setNfts([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadListedNFTs();
  }, [fetchMyNFTsOrListedNFTs, currentAccount]);

  // Fetch owned NFTs when component mounts or dependencies change
  useEffect(() => {
    if (!fetchMyNFTsOrListedNFTs || !currentAccount) return;
    
    const loadOwnedNFTs = async () => {
      try {
        setIsLoading(true);
        const items = await fetchMyNFTsOrListedNFTs("fetchMyNFTs");
        setMyNFTs(items || []);
        console.log("My NFTs (Owned):", items);
      } catch (error) {
        console.error("Error fetching my NFTs:", error);
        setMyNFTs([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadOwnedNFTs();
  }, [fetchMyNFTsOrListedNFTs, currentAccount]);

  // Refresh data when route changes (e.g., after purchase redirect)
  useEffect(() => {
    if (!router.isReady) return;

    const handleRouteChange = () => {
      // Small delay to ensure blockchain state is updated after transaction
      setTimeout(() => {
        if (fetchMyNFTsOrListedNFTs && currentAccount) {
          fetchMyNFTsOrListedNFTs("fetchMyNFTs")
            .then((items) => {
              setMyNFTs(items || []);
              console.log("Refreshed My NFTs after route change:", items);
            })
            .catch((error) => {
              console.error("Error refreshing my NFTs:", error);
            });
          
          fetchMyNFTsOrListedNFTs("fetchItemsListed")
            .then((items) => {
              setNfts(items || []);
            })
            .catch((error) => {
              console.error("Error refreshing listed NFTs:", error);
            });
        }
      }, 2000); // 2 second delay to ensure blockchain state is updated
    };

    // Check if we're on the author page and refresh
    if (router.pathname === "/author") {
      handleRouteChange();
    }

    router.events?.on("routeChangeComplete", handleRouteChange);

    return () => {
      router.events?.off("routeChangeComplete", handleRouteChange);
    };
  }, [router.isReady, router.pathname, fetchMyNFTsOrListedNFTs, currentAccount]);

  return (
    <div className={Style.author}>
      <Banner bannerImage={images.creatorbackground2} />
      {/* <AuthorProfileCard currentAccount={currentAccount} /> */}
      <AuthorTaps
        setCollectiables={setCollectiables}
        setCreated={setCreated}
        setLike={setLike}
        setFollower={setFollower}
        setFollowing={setFollowing}
        currentAccount={currentAccount}
      />

      <AuthorNFTCardBox
        collectiables={collectiables}
        created={created}
        like={like}
        follower={follower}
        following={following}
        nfts={nfts}
        myNFTS={myNFTs}
      />
      {/* <Title
        heading="Popular Creators"
        paragraph="Click on music icon and enjoy NTF music or audio
"
      />
      <div className={Style.author_box}>
        {followerArray.map((el, i) => (
          <FollowerTabCard i={i} el={el} />
        ))}
      </div> */}

      {/* <Brand /> */}
    </div>
  );
};

export default author;
