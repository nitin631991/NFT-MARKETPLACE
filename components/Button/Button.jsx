import React from "react";

//INTERNAL IMPORT
import Style from "./Button.module.css";

const Button = ({ btnName, handleClick, icon, classStyle, type = "button", disabled }) => {
  return (
    <div className={Style.box}>
      <button
        type={type}
        className={`${Style.button} ${classStyle}`}
        onClick={(e) => {
          if (handleClick) {
            handleClick(e);
          }
        }}
        disabled={disabled}
      >
        {icon} {btnName}
      </button>
    </div>
  );
};

export default Button;
