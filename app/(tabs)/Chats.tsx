import NotfoundPage from "@/components/ui/NotfoundPage";
import { translationChats } from "@/constants/langs/ChatsLang";
import React from "react";
import { GuestPrompt } from "../../components/Auth/GuestPrompt";
import { useAuthStore } from "../../stores/useAuthStore";

const Chats = () => {
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;
  const lang = useAuthStore((state) => state.lang);

  const t = translationChats[lang] || translationChats.ar;

  if (isGuest) {
    return (
      <GuestPrompt
        messageKey="messageHosts"
        icon="chatbubbles-outline"
        lang={lang}
      />
    );
  }
  return <NotfoundPage text={t.noChats} key={2} lang={lang} />;
};

export default Chats;
