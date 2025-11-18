import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";

//INTERNAL IMPORT
import Style from "./SliderCard.module.css";
import images from "../../../img";
import LikeProfile from "../../LikeProfile/LikeProfile";

const SliderCard = ({ videoNFTs }) => {
  return (
    <div>
      {videoNFTs && videoNFTs?.map((el, i) => (
        <motion.div key={i} className={Style.sliderCard}>
          <div className={Style.sliderCard_box}>
            <motion.div className={Style.sliderCard_box_img}>
              <video
                width="600"
                controls
                className={Style.NFTCardTwo_box_img_img}
              >
                <source src={el.tokenURI} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </motion.div>
            <div className={Style.sliderCard_box_title}>
              <p>NFT Video #{i + 1}</p>
              <div className={Style.sliderCard_box_title_like}>
                {/* <LikeProfile /> */}
                <small>{i + 1} of 100</small>
              </div>
            </div>

            <div className={Style.sliderCard_box_price}>
              {/* <div className={Style.sliderCard_box_price_box}>
                <small>NFT ID</small>
                <p>{el.tokenId}</p>
              </div> */}

              {/* <div className={Style.sliderCard_box_price_time}>
                <small>Remaining time</small>
                <p>
                  {i + 1}h : 15m : {i + 4}0s
                </p>
              </div> */}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};


export default SliderCard;
