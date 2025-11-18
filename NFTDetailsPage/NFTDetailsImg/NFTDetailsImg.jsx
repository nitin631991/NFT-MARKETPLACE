import React, { useState, useEffect, useContext } from "react";
import Image from "next/image";
import { BsImages } from "react-icons/bs";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { TiArrowSortedDown, TiArrowSortedUp } from "react-icons/ti";
import axios from "axios";
import { addItem } from '../../backend/api';
import { getItems } from '../../backend/api';
import { NFTMarketplaceContext } from "../../Context/NFTMarketplaceContext";

//INTERNAL IMPORT
import Style from "./NFTDetailsImg.module.css";
import images from "../../img";


const NFTDetailsImg = ({ nft }) => {
  const [description, setDescription] = useState(true);
  const [details, setDetails] = useState(true);
  const [like, setLike] = useState(false);
  const [formData, setFormData] = useState({
    address: '',
    like: '',
    nftid: 0
  })
  const { currentAccount, LikeIteam, fetchData, totalLikes } = useContext(
    NFTMarketplaceContext
  );

  const openDescription = () => {
    if (!description) {
      setDescription(true);
    } else {
      setDescription(false);
    }
  };

  const openDetails = () => {
    if (!details) {
      setDetails(true);
    } else {
      setDetails(false);
    }
  };

  const likeNFT = async () => {
    // debugger;
    if (!like) {
      setLike(true);
    } else {
      setLike(false);
    }
    formData.address = currentAccount;
    formData.like = like;
    formData.nftid = nft.tokenId;
    try {
      const response = await addItem(formData)
      // alert(response.data.message);
      fetchData();
    } catch (error) {
      console.error('Error saving data:', error);
      alert('Failed to save data');
    }
  };
  const getTotalLikesForNFT = (nftId) => {
    const list = Array.isArray(totalLikes) ? totalLikes : [];
    const likeData = list.find((like) => like._id === nftId.toString());
    return likeData ? likeData.totalLikes : 0; // Return totalLikes or 0 if not found
  };


  return (
    <div className={Style.NFTDetailsImg}>
      <div className={Style.NFTDetailsImg_box}>
        <div className={Style.NFTDetailsImg_box_NFT}>
          <div className={Style.NFTDetailsImg_box_NFT_like}>
            <BsImages className={Style.NFTDetailsImg_box_NFT_like_icon} />
            <p onClick={() => likeNFT()}>
              {(Array.isArray(LikeIteam) ? LikeIteam : []).map((item) => (
                item.nftid?.toString() === nft.tokenId?.toString() &&
                (item.address || "").toLowerCase() === (currentAccount || "").toLowerCase() && (
                  item.like === false ? (
                    <AiOutlineHeart
                      key={item._id}
                      className={Style.NFTDetailsImg_box_NFT_like_icon}
                    />
                  ) : (
                    <AiFillHeart
                      key={item._id}
                      className={Style.NFTDetailsImg_box_NFT_like_icon}
                    />
                  )
                )
              ))}

              <span>{getTotalLikesForNFT(nft.tokenId)}</span>
            </p>
          </div>

          <div className={Style.NFTDetailsImg_box_NFT_img}>
            {nft.filetype === "video/mp4" ? (
              <video
                width="600"
                controls
                className={Style.NFTCardTwo_box_img_img}
              >
                <source src={nft.tokenURI} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : (
              <Image
                src={nft.tokenURI}
                className={Style.NFTDetailsImg_box_NFT_img_img}
                alt="NFT image"
                width={700}
                height={800}
                objectFit="cover"
              />
            )}

          </div>
        </div>

        <div
          className={Style.NFTDetailsImg_box_description}
          onClick={() => openDescription()}
        >
          <p>Description</p>
          {description ? <TiArrowSortedUp /> : <TiArrowSortedDown />}
        </div>

        {description && (
          <div className={Style.NFTDetailsImg_box_description_box}>
            <p>{nft.description}</p>
          </div>
        )}

        <div
          className={Style.NFTDetailsImg_box_details}
          onClick={() => openDetails()}
        >
          <p>Details</p>
          {details ? <TiArrowSortedUp /> : <TiArrowSortedDown />}
        </div>

        {details && (
          <div className={Style.NFTDetailsImg_box_details_box}>
            <small>2000 x 2000 px.IMAGE(685KB)</small>
            <p>
              <small>Contract Address</small>
              <br></br>
              {nft.seller}
            </p>
            <p>
              <small>Token ID</small>
              &nbsp; &nbsp; {nft.tokenId}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NFTDetailsImg;
