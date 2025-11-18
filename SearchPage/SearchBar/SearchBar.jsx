import React, { useEffect, useState, useContext } from "react";
import { BsSearch, BsArrowRight } from "react-icons/bs";
import { NFTMarketplaceContext } from "../../Context/NFTMarketplaceContext";

//INTERNAL IMPORT
import Style from "./SearchBar.module.css";
const SearchBar = ({ onHandleSearch, onClearSearch }) => {
  const [search, setSearchs] = useState("");
  const [searchItem, setSearchItem] = useState(search);
  const { fetchNFTs, setSearch } = useContext(NFTMarketplaceContext);

  useEffect(() => {
    const timer = setTimeout(() => setSearchs(searchItem), 1000);
    return () => clearTimeout(timer);
  }, [searchItem]);

  useEffect(() => {
    if (search) {
      onHandleSearch(search);
    } else {
      onClearSearch();
    }
  }, [search]);

  const setSearchFilter = async (search) => {
    setSearchItem(search);
    await setSearch(search);
  }



  return (
    <div className={Style.SearchBar}>
      <div className={Style.SearchBar_box}>
        <BsSearch className={Style.SearchBar_box_icon} />
        <input
          type="text"
          placeholder="Type NFT Id..."
          onChange={(e) => setSearchFilter(e.target.value)}
          value={searchItem}
        />
        <BsArrowRight className={Style.SearchBar_box_icon} />
      </div>
    </div>
  );
};

export default SearchBar;
