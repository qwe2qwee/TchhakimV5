import { GuestPrompt } from "@/components/Auth/GuestPrompt";
import { CreateFormContainer } from "@/components/Create/CreateFormContainer";
import { useAuth } from "@/hooks/useAuth";
import React from "react";

const CreateScreen = ({ navigation }: any) => {
  const { lang, user } = useAuth();
  const isGuest = !user || user.isGuest;

  if (isGuest) {
    return (
      <GuestPrompt
        messageKey="createProduct"
        icon="add-circle-outline"
        lang={lang}
      />
    );
  }

  return <CreateFormContainer navigation={navigation} />;
};

export default CreateScreen;
