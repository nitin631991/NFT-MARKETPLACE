import React, { useState, useEffect, useContext } from "react";
import { MdClose } from "react-icons/md";
import { FaEthereum } from "react-icons/fa";

//INTERNAL IMPORT
import Style from "./OfferModal.module.css";
import { Button } from "../componentsindex";
import { NFTMarketplaceContext } from "../../Context/NFTMarketplaceContext";

const OfferModal = ({ isOpen, onClose, nft, vrgdaPrice, onOfferSubmitted }) => {
  const { submitOffer, currentAccount, accountBalance, getTokenOffers } = useContext(NFTMarketplaceContext);
  
  const [offerPrice, setOfferPrice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingOffers, setExistingOffers] = useState([]);
  const [highestOffer, setHighestOffer] = useState(null);

  // Fetch existing offers when modal opens
  useEffect(() => {
    if (isOpen && nft?.tokenId) {
      fetchOffers();
    }
  }, [isOpen, nft?.tokenId]);

  const fetchOffers = async () => {
    try {
      const offers = await getTokenOffers(parseInt(nft.tokenId));
      setExistingOffers(offers || []);
      
      // Find highest offer
      if (offers && offers.length > 0) {
        const highest = offers.reduce((prev, current) => 
          parseFloat(current.offerPrice) > parseFloat(prev.offerPrice) ? current : prev
        );
        setHighestOffer(highest);
      } else {
        setHighestOffer(null);
      }
    } catch (error) {
      console.error("Error fetching offers:", error);
    }
  };

  const handleSubmitOffer = async (e) => {
    // Prevent default only if event exists (from form submission)
    if (e && e.preventDefault) {
      e.preventDefault();
    }
    
    if (!offerPrice || parseFloat(offerPrice) <= 0) {
      alert("Please enter a valid offer price");
      return;
    }

    if (!currentAccount) {
      alert("Please connect your wallet");
      return;
    }

    if (parseFloat(offerPrice) > parseFloat(accountBalance || "0")) {
      alert("Insufficient balance");
      return;
    }

    // Check if user is the seller
    if (nft?.seller && nft.seller.toLowerCase() === currentAccount?.toLowerCase()) {
      alert("You cannot make an offer on your own NFT");
      return;
    }

    try {
      setIsSubmitting(true);
      await submitOffer(parseInt(nft.tokenId), offerPrice);
      
      // Reset form
      setOfferPrice("");
      
      // Refresh offers
      await fetchOffers();
      
      // Notify parent component
      if (onOfferSubmitted) {
        onOfferSubmitted();
      }
      
      alert("Offer submitted successfully!");
    } catch (error) {
      console.error("Error submitting offer:", error);
      // Error message is already set in context, just show it
      // The error modal will display the message
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  if (!isOpen) return null;

  return (
    <div className={Style.OfferModal} onClick={onClose}>
      <div className={Style.OfferModal_box} onClick={(e) => e.stopPropagation()}>
        <div className={Style.OfferModal_box_header}>
          <h2>Make an Offer</h2>
          <button className={Style.OfferModal_box_header_close} onClick={onClose}>
            <MdClose />
          </button>
        </div>

        <div className={Style.OfferModal_box_content}>
          {/* NFT Info */}
          <div className={Style.OfferModal_box_content_nft}>
            <h3>{nft?.name || `NFT #${nft?.tokenId}`}</h3>
            <div className={Style.OfferModal_box_content_nft_price}>
              <span>Current VRGDA Price:</span>
              <strong>
                <FaEthereum /> {vrgdaPrice ? parseFloat(vrgdaPrice).toFixed(4) : "N/A"} ETH
              </strong>
            </div>
            {nft?.price && (
              <div className={Style.OfferModal_box_content_nft_price}>
                <span>Original Price:</span>
                <span>
                  <FaEthereum /> {parseFloat(nft.price).toFixed(4)} ETH
                </span>
              </div>
            )}
          </div>

          {/* Highest Offer Display */}
          {highestOffer && (
            <div className={Style.OfferModal_box_content_highest}>
              <p>Highest Offer: <strong><FaEthereum /> {parseFloat(highestOffer.offerPrice).toFixed(4)} ETH</strong></p>
              <small>by {formatAddress(highestOffer.offerer)}</small>
            </div>
          )}

          {/* Offer Form */}
          <form onSubmit={handleSubmitOffer} className={Style.OfferModal_box_content_form}>
            <div className={Style.OfferModal_box_content_form_input}>
              <label>Your Offer (ETH)</label>
              <div className={Style.OfferModal_box_content_form_input_box}>
                <FaEthereum className={Style.OfferModal_box_content_form_input_box_icon} />
                <input
                  type="number"
                  step="0.0001"
                  min="0"
                  placeholder="Enter offer amount"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  required
                />
              </div>
              {accountBalance && (
                <small>Your Balance: {parseFloat(accountBalance).toFixed(4)} ETH</small>
              )}
            </div>

            <div className={Style.OfferModal_box_content_form_buttons}>
              <Button
                btnName={isSubmitting ? "Submitting..." : "Submit Offer"}
                handleClick={handleSubmitOffer}
                classStyle={Style.button}
                type="submit"
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={onClose}
                className={Style.cancelButton}
                disabled={isSubmitting}
              >
                Cancel
              </button>
            </div>
          </form>

          {/* Existing Offers List */}
          {existingOffers.length > 0 && (
            <div className={Style.OfferModal_box_content_offers}>
              <h4>Active Offers ({existingOffers.length})</h4>
              <div className={Style.OfferModal_box_content_offers_list}>
                {existingOffers
                  .sort((a, b) => parseFloat(b.offerPrice) - parseFloat(a.offerPrice))
                  .map((offer) => (
                    <div key={offer.offerId} className={Style.OfferModal_box_content_offers_list_item}>
                      <div>
                        <strong><FaEthereum /> {parseFloat(offer.offerPrice).toFixed(4)} ETH</strong>
                        <small>{formatAddress(offer.offerer)}</small>
                      </div>
                      <small>{formatTime(offer.timestamp)}</small>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OfferModal;

