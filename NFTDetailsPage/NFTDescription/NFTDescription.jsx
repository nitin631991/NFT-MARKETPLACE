import React, { useState, useEffect, useContext } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  MdVerified,
  MdCloudUpload,
  MdTimer,
  MdReportProblem,
  MdOutlineDeleteSweep,
} from "react-icons/md";
import { BsThreeDots } from "react-icons/bs";
import { FaWallet, FaPercentage } from "react-icons/fa";
import {
  TiSocialFacebook,
  TiSocialLinkedin,
  TiSocialTwitter,
  TiSocialYoutube,
  TiSocialInstagram,
} from "react-icons/ti";
import { BiTransferAlt, BiDollar } from "react-icons/bi";

//INTERNAL IMPORT
import Style from "./NFTDescription.module.css";
import images from "../../img";
import { Button, OfferModal } from "../../components/componentsindex.js";
import { NFTTabs } from "../NFTDetailsIndex";
import { CountDown } from "../../components/componentsindex.js";

//IMPORT SMART CONTRACT
import { NFTMarketplaceContext } from "../../Context/NFTMarketplaceContext";

const NFTDescription = ({ nft }) => {
  const [social, setSocial] = useState(false);
  const [NFTMenu, setNFTMenu] = useState(false);
  const [history, setHistory] = useState(true);
  const [provanance, setProvanance] = useState(false);
  const [owner, setOwner] = useState(false);
  const [vrgdaPrice, setVrgdaPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [isLoadingPrice, setIsLoadingPrice] = useState(true);
  const [startTime, setStartTime] = useState(null);
  const [timeElapsed, setTimeElapsed] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isLoadingAuction, setIsLoadingAuction] = useState(true);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const router = useRouter();

  const historyArray = [
    images.user1,
    images.user2,
    images.user3,
    images.user4,
    images.user5,
  ];
  const provananceArray = [
    images.user6,
    images.user7,
    images.user8,
    images.user9,
    images.user10,
  ];
  const ownerArray = [
    images.user1,
    images.user8,
    images.user2,
    images.user6,
    images.user5,
  ];

  const openSocial = () => {
    if (!social) {
      setSocial(true);
      setNFTMenu(false);
    } else {
      setSocial(false);
    }
  };

  const openNFTMenu = () => {
    if (!NFTMenu) {
      setNFTMenu(true);
      setSocial(false);
    } else {
      setNFTMenu(false);
    }
  };

  const openTabs = (e) => {
    const btnText = e.target.innerText;

    if (btnText == "Bid History") {
      setHistory(true);
      setProvanance(false);
      setOwner(false);
    } else if (btnText == "Provanance") {
      setHistory(false);
      setProvanance(true);
      setOwner(false);
    }
  };

  const openOwmer = () => {
    if (!owner) {
      setOwner(true);
      setHistory(false);
      setProvanance(false);
    } else {
      setOwner(false);
      setHistory(true);
    }
  };

  //SMART CONTRACT DATA
  const { buyNFT, currentAccount, getVRGDAPrice, getMarketItem } = useContext(NFTMarketplaceContext);
  console.log("nft", nft);

  // Helper function to calculate time elapsed
  const calculateTimeElapsed = (startTimestamp) => {
    if (!startTimestamp) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    
    const now = Math.floor(Date.now() / 1000); // Current time in seconds
    const elapsed = now - startTimestamp;
    
    if (elapsed <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    
    const days = Math.floor(elapsed / 86400);
    const hours = Math.floor((elapsed % 86400) / 3600);
    const minutes = Math.floor((elapsed % 3600) / 60);
    const seconds = elapsed % 60;
    
    return { days, hours, minutes, seconds };
  };

  // Fetch market item details including startTime
  useEffect(() => {
    if (!nft || !nft.tokenId) return;

    const fetchMarketItemDetails = async () => {
      try {
        setIsLoadingAuction(true);
        const item = await getMarketItem(parseInt(nft.tokenId));
        
        if (item && item.startTime) {
          setStartTime(item.startTime);
          // Store original price if not already set
          if (!originalPrice && item.price) {
            setOriginalPrice(item.price);
          }
        }
        setIsLoadingAuction(false);
      } catch (error) {
        console.error("Error fetching market item details:", error);
        setIsLoadingAuction(false);
      }
    };

    fetchMarketItemDetails();
  }, [nft?.tokenId, getMarketItem]);

  // Update timer every second
  useEffect(() => {
    if (!startTime) return;

    // Update immediately
    setTimeElapsed(calculateTimeElapsed(startTime));

    // Update every second
    const timerInterval = setInterval(() => {
      setTimeElapsed(calculateTimeElapsed(startTime));
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [startTime]);

  // Fetch VRGDA price initially and set up auto-update interval
  useEffect(() => {
    if (!nft || !nft.tokenId || !nft.price) return;

    // Store original price on first load
    if (!originalPrice && nft.price) {
      setOriginalPrice(nft.price);
    }

    const fetchVRGDAPrice = async (isInitialLoad = false) => {
      try {
        if (nft.price && nft.tokenId) {
          if (isInitialLoad) {
            setIsLoadingPrice(true);
          }
          const price = await getVRGDAPrice(nft.price, parseInt(nft.tokenId));
          setVrgdaPrice(price.toString());
          setIsLoadingPrice(false);
        }
      } catch (error) {
        console.error("Error fetching VRGDA price:", error);
        // Fallback to original price if VRGDA fails
        setVrgdaPrice(nft.price || "0");
        setIsLoadingPrice(false);
      }
    };

    // Fetch immediately
    fetchVRGDAPrice(true);

    // Set up interval to update price every 3 seconds (VRGDA prices change over time)
    const intervalId = setInterval(() => fetchVRGDAPrice(false), 3000);

    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, [nft?.tokenId, nft?.price, getVRGDAPrice]); // Only re-run if tokenId or price changes


  return (
    <div className={Style.NFTDescription}>
      <div className={Style.NFTDescription_box}>
        {/* //Part ONE */}
        <div className={Style.NFTDescription_box_share}>
          <p>Virtual Worlds</p>
          <div className={Style.NFTDescription_box_share_box}>
            {/* <MdCloudUpload
              className={Style.NFTDescription_box_share_box_icon}
              onClick={() => openSocial()}
            /> */}

            {social && (
              <div className={Style.NFTDescription_box_share_box_social}>
                <a href="#">
                  <TiSocialFacebook /> Facebook
                </a>
                <a href="#">
                  <TiSocialInstagram /> Instragram
                </a>
                <a href="#">
                  <TiSocialLinkedin /> LinkedIn
                </a>
                <a href="#">
                  <TiSocialTwitter /> Twitter
                </a>
                <a href="#">
                  <TiSocialYoutube /> YouTube
                </a>
              </div>
            )}

            {/* <BsThreeDots
              className={Style.NFTDescription_box_share_box_icon}
              onClick={() => openNFTMenu()}
            /> */}

            {NFTMenu && (
              <div className={Style.NFTDescription_box_share_box_social}>
                <a href="#">
                  <BiDollar /> Change price
                </a>
                <a href="#">
                  <BiTransferAlt /> Transfer
                </a>
                <a href="#">
                  <MdReportProblem /> Report abouse
                </a>
                <a href="#">
                  <MdOutlineDeleteSweep /> Delete item
                </a>
              </div>
            )}
          </div> 
        </div>
        {/* //Part TWO */}
        <div className={Style.NFTDescription_box_profile}>
          <h1>
            {nft.name} #{nft.tokenId}
          </h1>
          <div className={Style.NFTDescription_box_profile_box}>
            <div className={Style.NFTDescription_box_profile_box_left}>
              <Image
                src={images.user1}
                alt="profile"
                width={40}
                height={40}
                className={Style.NFTDescription_box_profile_box_left_img}
              />
              <div className={Style.NFTDescription_box_profile_box_left_info}>
                <small>Creator</small> <br />
                {/* <Link href={{ pathname: "/author", query: `${nft.seller}` }}> */}
                <Link href={{ pathname: "/author" }}>
                  <span>
                    Karli Costa <MdVerified />
                  </span>
                </Link>
              </div>
            </div>

            <div className={Style.NFTDescription_box_profile_box_right}>
              <Image
                src={images.creatorbackground1}
                alt="profile"
                width={40}
                height={40}
                className={Style.NFTDescription_box_profile_box_left_img}
              />

              <div className={Style.NFTDescription_box_profile_box_right_info}>
                <small>Collection</small> <br />
                <span>
                  Mokeny app <MdVerified />
                </span>
              </div>
            </div>
          </div>

          <div className={Style.NFTDescription_box_profile_biding}>
            <p>
              <MdTimer /> <span>VRGDA Auction Active - Time Elapsed:</span>
            </p>

            <div className={Style.NFTDescription_box_profile_biding_box_timer}>
              {isLoadingAuction ? (
                <div style={{ padding: "1rem", textAlign: "center" }}>
                  <span>Loading auction data...</span>
                </div>
              ) : startTime ? (
                <>
                  <div
                    className={
                      Style.NFTDescription_box_profile_biding_box_timer_item
                    }
                  >
                    <p>{timeElapsed.days}</p>
                    <span>{timeElapsed.days === 1 ? "Day" : "Days"}</span>
                  </div>
                  <div
                    className={
                      Style.NFTDescription_box_profile_biding_box_timer_item
                    }
                  >
                    <p>{timeElapsed.hours}</p>
                    <span>{timeElapsed.hours === 1 ? "Hour" : "Hours"}</span>
                  </div>
                  <div
                    className={
                      Style.NFTDescription_box_profile_biding_box_timer_item
                    }
                  >
                    <p>{timeElapsed.minutes}</p>
                    <span>{timeElapsed.minutes === 1 ? "Min" : "Mins"}</span>
                  </div>
                  <div
                    className={
                      Style.NFTDescription_box_profile_biding_box_timer_item
                    }
                  >
                    <p>{timeElapsed.seconds}</p>
                    <span>{timeElapsed.seconds === 1 ? "Sec" : "Secs"}</span>
                  </div>
                </>
              ) : (
                <div style={{ padding: "1rem", textAlign: "center" }}>
                  <span>Auction data unavailable</span>
                </div>
              )}
            </div>

            <div className={Style.NFTDescription_box_profile_biding_box_price}>
              <div
                className={
                  Style.NFTDescription_box_profile_biding_box_price_bid
                }
              >
                <small>Current Price (VRGDA)</small>
                <p>
                  {isLoadingPrice && (!vrgdaPrice || vrgdaPrice === "") ? (
                    <span>Loading...</span>
                  ) : (() => {
                    // Determine which price to display
                    const displayPrice = vrgdaPrice || nft.price || "0";
                    
                    // Parse and format the price
                    const priceNum = parseFloat(displayPrice);
                    if (isNaN(priceNum) || priceNum <= 0) {
                      return <span>Price unavailable</span>;
                    }
                    
                    const formattedPrice = priceNum.toFixed(4);
                    const usdPrice = (priceNum * 3591.01).toFixed(2);
                    
                    // Calculate price change percentage
                    const originalPriceNum = parseFloat(originalPrice || nft.price || "0");
                    const priceChange = originalPriceNum > 0 
                      ? ((priceNum - originalPriceNum) / originalPriceNum * 100).toFixed(2)
                      : "0.00";
                    const isDecreased = parseFloat(priceChange) < 0;
                    
                    return (
                      <>
                        <strong style={{ fontSize: "1.5rem", color: isDecreased ? "#ff6b6b" : "#51cf66" }}>
                          {formattedPrice} ETH
                        </strong>
                        {vrgdaPrice && (
                          <>
                            <span style={{ marginLeft: "0.5rem", opacity: 0.8 }}>
                              ( ≈ ${usdPrice})
                            </span>
                            {originalPriceNum > 0 && (
                              <span 
                                style={{ 
                                  marginLeft: "0.5rem", 
                                  fontSize: "0.9rem",
                                  color: isDecreased ? "#ff6b6b" : "#51cf66",
                                  fontWeight: "500"
                                }}
                              >
                                {isDecreased ? "↓" : "↑"} {Math.abs(parseFloat(priceChange)).toFixed(2)}%
                              </span>
                            )}
                          </>
                        )}
                      </>
                    );
                  })()}
                </p>
                {originalPrice && vrgdaPrice && (
                  <small style={{ opacity: 0.7, marginTop: "0.5rem", display: "block" }}>
                    Original Price: {parseFloat(originalPrice).toFixed(4)} ETH
                  </small>
                )}
              </div>

              {/* <span>[96 in stock]</span> */}
            </div>

            <div className={Style.NFTDescription_box_profile_biding_box_button}>
              {nft && nft.seller && currentAccount == nft.seller.toLowerCase() ? (
                <p>You can't buy your own NFT</p>
              ) : nft && nft.owner && currentAccount == nft.owner.toLowerCase() ? (
                <Button
                  icon={<FaWallet />}
                  btnName="List on Marketplace"
                  handleClick={() =>
                    router.push(
                      `/reSellToken?id=${nft.tokenId}&tokenURI=${nft.tokenURI}&price=${nft.price}`
                    )
                  }
                  classStyle={Style.button}
                />
              ) : (
                <Button
                  icon={<FaWallet />}
                  btnName="Buy NFT"
                  handleClick={() => {
                    // Use VRGDA price if available, otherwise fallback to original price
                    const nftWithVRGDAPrice = {
                      ...nft,
                      price: vrgdaPrice || nft.price
                    };
                    buyNFT(nftWithVRGDAPrice);
                  }}
                  classStyle={Style.button}
                />
              )}

              <Button
                icon={<FaPercentage />}
                btnName="Make offer"
                handleClick={() => setIsOfferModalOpen(true)}
                classStyle={Style.button}
              />
            </div>

            {/* Offer Modal */}
            <OfferModal
              isOpen={isOfferModalOpen}
              onClose={() => setIsOfferModalOpen(false)}
              nft={nft}
              vrgdaPrice={vrgdaPrice}
              onOfferSubmitted={() => {
                // Refresh offers or update UI if needed
                setIsOfferModalOpen(false);
              }}
            />

            {/* <div className={Style.NFTDescription_box_profile_biding_box_tabs}>
              <button onClick={(e) => openTabs(e)}>Bid History</button>
              <button onClick={(e) => openTabs(e)}>Provanance</button>
              <button onClick={() => openOwmer()}>Owner</button>
            </div> */}

            {/* {history && (
              <div className={Style.NFTDescription_box_profile_biding_box_card}>
                <NFTTabs dataTab={historyArray} />
              </div>
            )}
            {provanance && (
              <div className={Style.NFTDescription_box_profile_biding_box_card}>
                <NFTTabs dataTab={provananceArray} />
              </div>
            )}

            {owner && (
              <div className={Style.NFTDescription_box_profile_biding_box_card}>
                <NFTTabs dataTab={ownerArray} icon={<MdVerified />} />
              </div>
            )} */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NFTDescription;
