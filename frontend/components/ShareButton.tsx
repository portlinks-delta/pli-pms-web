"use client";

import { Share2Icon } from "lucide-react";
import { Button } from "./ui/button";

const ShareButton = ({
  title,
  desc,
  url,
}: {
  title: string;
  desc: string;
  url: string;
}) => {
  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: desc,
          url,
        });
      } catch (err) {
        console.log("Share cancelled");
      }
    } else {
      alert("Sharing not supported on this device.");
    }
  };
  return (
    <>
      <Button onClick={nativeShare}>
        <Share2Icon /> Share
      </Button>
    </>
  );
};

export default ShareButton;
