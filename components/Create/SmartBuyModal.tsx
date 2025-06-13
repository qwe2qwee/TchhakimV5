// components/ProductBuyModal.tsx
import { useProductModal } from "@/stores/modalStore";
import { LanguageType } from "@/types/modal";
import React from "react";
import BuyModal from "./BuyModal";

interface ProductBuyModalProps {
  language?: LanguageType;
  onPurchaseAction?: () => void; // When user clicks buy/purchase
}

export const ProductBuyModal: React.FC<ProductBuyModalProps> = ({
  language = "en",
  onPurchaseAction,
}) => {
  const { isModalVisible, hideModal } = useProductModal();

  const handleClose = (reason?: string): void => {
    const userDismissed = reason !== "action_taken";
    hideModal(userDismissed);
  };

  const handlePurchaseAction = (): void => {
    // Track the purchase action
    onPurchaseAction?.();
    // Close modal (not user dismissed since they took action)
    hideModal(false);
  };

  return (
    <BuyModal
      isVisible={isModalVisible}
      onClose={handleClose}
      onAction={handlePurchaseAction}
      language={language}
      testID="product-buy-modal"
    />
  );
};
