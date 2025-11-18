import React, { useState } from "react";
import {
  FaFilter,
  FaAngleDown,
  FaAngleUp,
  FaWallet,
  FaMusic,
  FaVideo,
  FaImages,
  FaUserAlt,
} from "react-icons/fa";
import { AiFillCloseCircle } from "react-icons/ai";
import { MdVerified } from "react-icons/md";
import { TiTick } from "react-icons/ti";
import { useRouter } from 'next/router';
//INTERNAL IMPORT
import Style from "./Filter.module.css";

const Filter = () => {
  const [filter, setFilter] = useState(true);
  const [image, setImage] = useState(true);
  const [video, setVideo] = useState(true);
  const [music, setMusic] = useState(true);
  const [category, setCaregory] = useState("");

  //FUNCTION SECTION
  const openFilter = () => {
    if (!filter) {
      setFilter(true);
    } else {
      setFilter(false);
    }
  };

  const router = useRouter();

  const openImage = () => {
    if (!image) {
      setImage((prev) => {
        const newState = !prev;
        router.push(`/searchPage?image=${newState}&video=${video}&music=${music}&filter=${category}`);
        return newState;
      });
    } else {
      setImage((prev) => {
        const newState = !prev;
        router.push(`/searchPage?image=${newState}&video=${video}&music=${music}&filter=${category}`);
        return newState;
      });
    }
  };

  const openVideo = () => {
    if (!video) {
      setVideo((prev) => {
        const newState = !prev;
        router.push(`/searchPage?image=${image}&video=${newState}&music=${music}&filter=${category}`);
        return newState;
      });
    } else {
      setVideo((prev) => {
        const newState = !prev;
        router.push(`/searchPage?image=${image}&video=${newState}&music=${music}&filter=${category}`);
        return newState;
      });
    }
  };

  const openMusic = () => {
    if (!music) {
      setMusic((prev) => {
        const newState = !prev;
        router.push(`/searchPage?image=${image}&video=${video}&music=${newState}&filter=${category}`);
        return newState;
      });
    } else {
      setMusic((prev) => {
        const newState = !prev;
        router.push(`/searchPage?image=${image}&video=${video}&music=${newState}&filter=${category}`);
        return newState;
      });
    }
  };

  const OpenFilter = (category) => {
    setCaregory(category)
    router.push(`/searchPage?image=${image}&video=${video}&music=${music}&category=${category}`);
  }


  return (
    <div className={Style.filter}>
      <div className={Style.filter_box}>
        <div className={Style.filter_box_left}>
          <button onClick={() => OpenFilter("NFTs")}>NFTs</button>
          <button onClick={() => OpenFilter("Arts")}>Arts</button>
          <button onClick={() => OpenFilter("Musics")}>Musics</button>
          <button onClick={() => OpenFilter("Sports")}>Sports</button>
          <button onClick={() => OpenFilter("Photography")}>Photography</button>
        </div>

        <div className={Style.filter_box_right}>
          <div
            className={Style.filter_box_right_box}
            onClick={() => openFilter()}
          >
            <FaFilter />
            <span>Filter</span> {filter ? <FaAngleDown /> : <FaAngleUp />}
          </div>
        </div>
      </div>

      {filter && (
        <div className={Style.filter_box_items}>
          {/* <div className={Style.filter_box_items_box}>
            <div className={Style.filter_box_items_box_item}>
              <FaWallet /> <span>10 ETH</span>
              <AiFillCloseCircle />
            </div>
          </div> */}

          <div className={Style.filter_box_items_box}>
            <div
              className={Style.filter_box_items_box_item_trans}
              onClick={() => openImage()}
            >
              <FaImages /> <small>Images</small>
              {image ? < TiTick /> : <AiFillCloseCircle />}
            </div>
          </div>

          <div className={Style.filter_box_items_box}>
            <div
              className={Style.filter_box_items_box_item_trans}
              onClick={() => openVideo()}
            >
              <FaVideo /> <small>Videos</small>
              {video ? < TiTick /> : <AiFillCloseCircle />}
            </div>
          </div>

          <div className={Style.filter_box_items_box}>
            <div
              className={Style.filter_box_items_box_item_trans}
              onClick={() => openMusic()}
            >
              <FaMusic /> <small>Musics</small>
              {music ? < TiTick /> : <AiFillCloseCircle />}
            </div>
          </div>

          <div className={Style.filter_box_items_box}>
            {/* <div className={Style.filter_box_items_box_item}>
              <FaUserAlt /> <span>Verified</span>
              <MdVerified />
            </div> */}
          </div>
        </div>
      )}
    </div>
  );
};

export default Filter;
