import CreateErrorModal from "@/components/Create/CreateErrorModal";
import { CustomCancelModal } from "@/components/Create/CustomCancelModal";
import { LangType } from "@/types/authTypes";
import React from "react";

interface CreateModalsProps {
  showCancelModal: boolean;
  onCloseCancelModal: () => void;
  onConfirmCancel: () => void;
  errorModalVisible: boolean;
  errorModalMessage: string;
  onCloseErrorModal: () => void;
  lang: LangType;
  isDeleting: boolean;
}

export const CreateModals: React.FC<CreateModalsProps> = ({
  showCancelModal,
  onCloseCancelModal,
  onConfirmCancel,
  errorModalVisible,
  errorModalMessage,
  onCloseErrorModal,
  lang,
  isDeleting,
}) => {
  return (
    <>
      <CustomCancelModal
        visible={showCancelModal}
        onClose={onCloseCancelModal}
        onConfirm={onConfirmCancel}
        lang={lang}
        isDeleting={isDeleting}
      />

      <CreateErrorModal
        isVisible={errorModalVisible}
        errorMessage={errorModalMessage}
        onClose={onCloseErrorModal}
      />
    </>
  );
};
