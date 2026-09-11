import React from "react";
import styles from "./AnnouncementBar.module.css";

const AnnouncementBar: React.FC = () => {
  return (
    <div className={styles.announcementBar}>
      <div className={styles.marquee}>
        <div className={styles.marqueeContent}>
          <span>Buy a product from ₦50,000 upward to get free shipping!</span>
          <span>Buy a product from ₦50,000 upward to get free shipping!</span>
          <span>Buy a product from ₦50,000 upward to get free shipping!</span>
          <span>Buy a product from ₦50,000 upward to get free shipping!</span>
        </div>
        <div className={styles.marqueeContent} aria-hidden="true">
          <span>Buy a product from ₦50,000 upward to get free shipping!</span>
          <span>Buy a product from ₦50,000 upward to get free shipping!</span>
          <span>Buy a product from ₦50,000 upward to get free shipping!</span>
          <span>Buy a product from ₦50,000 upward to get free shipping!</span>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBar;
