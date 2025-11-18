import React, { useState, useContext, useEffect, useMemo } from "react";
import Image from "next/image";
import { BsImage } from "react-icons/bs";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { MdVerified, MdTimer } from "react-icons/md";
import Link from "next/link";
import axios from "axios";

//INTERNAL IMPORT
import Style from "./NFTCardTwo.module.css";
import { LikeProfile } from "../../components/componentsindex";
import { Auction } from "../../components/componentsindex";
import { NFTMarketplaceContext } from "../../Context/NFTMarketplaceContext";

const NFTCardTwo = ({ NFTData, music, video, image, category }) => {
  const { currentAccount, LikeIteam, totalLikes, Allnftdata, getVRGDAPrice, search } = useContext(NFTMarketplaceContext);
  const [like, setLike] = useState(false);
  const [likeInc, setLikeInc] = useState(21);
  const [filetype, setFiletype] = useState([]);
  const [vrgdaPrices, setVrgdaPrices] = useState({});

  const likeNFT = () => {
    if (!like) {
      setLike(true);
      setLikeInc(23);
    } else {
      setLike(false);
      setLikeInc(23 + 1);
    }
  };
  const filteredData = useMemo(() => {
    const source = Array.isArray(NFTData) ? NFTData : [];
    if (!search) return source;
    return source.filter((item) => item.tokenId && item.tokenId.toString().includes(search));
  }, [NFTData, search]);



  const imageNFTsBase = useMemo(
    () => filteredData?.filter((el) => el.filetype === "image/jpeg" || el.filetype === "image/png") || [],
    [filteredData]
  );
  const videoNFTsBase = useMemo(
    () => filteredData?.filter((el) => el.filetype === "video/mp4") || [],
    [filteredData]
  );

  const imageNFTs = useMemo(() => {
    if (category == null || category === "NFTs") return imageNFTsBase;
    return imageNFTsBase.filter((imageNft) =>
      Allnftdata.some((nftData) => parseInt(nftData.newTokenId) === imageNft.tokenId && nftData.category == category)
    );
  }, [imageNFTsBase, Allnftdata, category]);

  const videoNFTs = useMemo(() => {
    if (category == null || category === "NFTs") return videoNFTsBase;
    return videoNFTsBase.filter((videoNft) =>
      Allnftdata.some((nftData) => parseInt(nftData.newTokenId) === videoNft.tokenId && nftData.category == category)
    );
  }, [videoNFTsBase, Allnftdata, category]);

  const getTotalLikesForNFT = (nftId) => {
    const likeData = (Array.isArray(totalLikes) ? totalLikes : []).find(
      (el) => el._id === nftId.toString()
    );
    return likeData ? likeData.totalLikes : 0; // Return totalLikes or 0 if not found
  };

  useEffect(() => {
    const fetchPrices = async () => {
      const pricesMap = {};
      for (const item of filteredData) {
        try {
          const price = await getVRGDAPrice(item.price, item.tokenId);
          pricesMap[item.tokenId] = price;
        } catch (error) {
          console.error("Error fetching VRGDA price for token:", item.tokenId, error);
        }
      }
      setVrgdaPrices(pricesMap);
    };

    fetchPrices();
  }, [filteredData, getVRGDAPrice]);

  return (

    //<Auction />
    <div className={Style.NFTCardTwo}>
      {/* Render Image NFTs if `image` is true */}

      {image === "true" && imageNFTs?.map((el, i) => (
        <Link
          href={{
            pathname: "/NFT-details",
            query: {
              price: el.price || "",
              tokenId: el.tokenId || "",
              seller: el.seller || "",
              owner: el.owner || "",
              image: el.image || "",
              name: el.name || "",
              description: el.description || "",
              tokenURI: el.tokenURI || "",
              filetype: el.filetype || "",
            }
          }}
          key={`image-${i}`}
        >
          <div className={Style.NFTCardTwo_box}>
            <div className={Style.NFTCardTwo_box_like}>
              <div className={Style.NFTCardTwo_box_like_box}>
                <div className={Style.NFTCardTwo_box_like_box_box}>
                  <BsImage className={Style.NFTCardTwo_box_like_box_box_icon} />
                  <p onClick={() => likeNFT()}>
                    {(Array.isArray(LikeIteam) ? LikeIteam : []).map((iteam) => {
                      const isTokenMatch = iteam.nftid === el.tokenId.toString();
                      const isAddressMatch = (iteam.address || "").toLowerCase() === (currentAccount || "").toLowerCase();

                      if (isTokenMatch && isAddressMatch) {
                        return iteam.like ? (
                          <AiFillHeart
                            key={iteam._id}
                            className={Style.NFTDetailsImg_box_NFT_like_icon}
                          />
                        ) : (
                          <AiOutlineHeart
                            key={iteam._id}
                            className={Style.NFTDetailsImg_box_NFT_like_icon}
                          />
                        );
                      }

                      return null;
                    })} <span>{getTotalLikesForNFT(el.tokenId)}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className={Style.NFTCardTwo_box_img}>
              {el.filetype === "image/jpeg" || el.filetype === "image/png" ? (
                <Image
                  src={typeof el.image === "undefined" ? el.tokenURI : el.image}
                  alt="NFT"
                  width={300}
                  height={300}
                  objectFit="cover"
                  className={Style.NFTCardTwo_box_img_img}
                />
              ) : null}
            </div>

            <div className={Style.NFTCardTwo_box_info}>
              <div className={Style.NFTCardTwo_box_info_left}>
                {/* <LikeProfile />
                <p>{el.name}</p> */}
              </div>
              {/* <small>4{i + 2}</small> */}
            </div>

            <div className={Style.NFTCardTwo_box_price}>
              <div className={Style.NFTCardTwo_box_price_box}>
                <small>Current Price</small>
                <p>{vrgdaPrices[el.tokenId] ? `${vrgdaPrices[el.tokenId]} ETH` : "Loading..."}</p>
              </div>
              <p className={Style.NFTCardTwo_box_price_stock}>
                {/* <MdTimer /> <span>{i + 1} hours left</span> */}
              </p>
            </div>
          </div>
        </Link>
      ))
      }

      {/* Render Video NFTs if `video` is true */}
      {
        video === "true" && videoNFTs?.map((el, i) => (
          <Link
            href={{
              pathname: "/NFT-details",
              query: {
                price: el.price || "",
                tokenId: el.tokenId || "",
                seller: el.seller || "",
                owner: el.owner || "",
                image: el.image || "",
                name: el.name || "",
                description: el.description || "",
                tokenURI: el.tokenURI || "",
                filetype: el.filetype || "",
              }
            }}
            key={`video-${i}`}
          >
            <div className={Style.NFTCardTwo_box}>
              <div className={Style.NFTCardTwo_box_like}>
                <div className={Style.NFTCardTwo_box_like_box}>
                  <div className={Style.NFTCardTwo_box_like_box_box}>
                    <BsImage className={Style.NFTCardTwo_box_like_box_box_icon} />
                    <p onClick={() => likeNFT()}>
                      {(Array.isArray(LikeIteam) ? LikeIteam : []).map((item) => {
                        const isTokenMatch = item.nftid === el.tokenId.toString();
                        const isAddressMatch = (item.address || "").toLowerCase() === (currentAccount || "").toLowerCase();

                        if (isTokenMatch && isAddressMatch) {
                          return item.like ? (
                            <AiFillHeart
                              key={item._id}
                              className={Style.NFTDetailsImg_box_NFT_like_icon}
                            />
                          ) : (
                            <AiOutlineHeart
                              key={item._id}
                              className={Style.NFTDetailsImg_box_NFT_like_icon}
                            />
                          );
                        }

                        return null;
                      })}
                      <span>{getTotalLikesForNFT(el.tokenId)}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className={Style.NFTCardTwo_box_img}>
                {el.filetype === "video/mp4" ? (
                  <video
                    width="350"
                    controls
                    className={Style.NFTCardTwo_box_img_img}
                  >
                    <source src={el.tokenURI} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ) : null}
              </div>

              <div className={Style.NFTCardTwo_box_info}>
                <div className={Style.NFTCardTwo_box_info_left}>
                  {/* <LikeProfile />
                  <p>{el.name}</p> */}
                </div>
                {/* <small>4{i + 2}</small> */}
              </div>

              <div className={Style.NFTCardTwo_box_price}>
                <div className={Style.NFTCardTwo_box_price_box}>
                  <small>Current Price</small>
                  <p>{vrgdaPrices[el.tokenId] ? `${vrgdaPrices[el.tokenId]} ETH` : "Loading..."}</p>
                </div>
                <p className={Style.NFTCardTwo_box_price_stock}>
                  {/* <MdTimer /> <span>{i + 1} hours left</span> */}
                </p>
              </div>
            </div>
          </Link>
        ))
      }
    </div >
  );


};

export default NFTCardTwo;
