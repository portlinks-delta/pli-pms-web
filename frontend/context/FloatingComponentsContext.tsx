"use client";
import { createContext, useContext, useState, ReactNode } from "react";

interface FloatingComponentsContextType {
  isChatbotOpen: boolean;
  setIsChatbotOpen: (open: boolean) => void;
  isInquiryOpen: boolean;
  setIsInquiryOpen: (open: boolean) => void;
  isPartnershipOpen: boolean;
  setIsPartnershipOpen: (open: boolean) => void;
}

const FloatingComponentsContext = createContext<
  FloatingComponentsContextType | undefined
>(undefined);

export const useFloatingComponents = () => {
  const context = useContext(FloatingComponentsContext);
  if (context === undefined) {
    throw new Error(
      "useFloatingComponents must be used within a FloatingComponentsProvider",
    );
  }
  return context;
};

interface FloatingComponentsProviderProps {
  children: ReactNode;
}

export const FloatingComponentsProvider = ({
  children,
}: FloatingComponentsProviderProps) => {
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [isPartnershipOpen, setIsPartnershipOpen] = useState(false);

  return (
    <FloatingComponentsContext.Provider
      value={{
        isChatbotOpen,
        setIsChatbotOpen,
        isInquiryOpen,
        setIsInquiryOpen,
        isPartnershipOpen,
        setIsPartnershipOpen,
      }}
    >
      {children}
    </FloatingComponentsContext.Provider>
  );
};
