import NotfoundPage from "@/components/ui/NotfoundPage";
import { translationPorducts } from "@/constants/langs/ProductsLang";
import React from "react";
import { GuestPrompt } from "../../components/Auth/GuestPrompt";
import { useAuthStore } from "../../stores/useAuthStore";

const Products = () => {
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;
  const lang = useAuthStore((state) => state.lang);

  const t = translationPorducts[lang] || translationPorducts.ar;

  if (isGuest) {
    return (
      <GuestPrompt
        messageKey="viewProducts"
        icon="bookmark-outline"
        lang={lang}
      />
    );
  }

  return <NotfoundPage text={t.noProducts} key={1} lang={lang} />;
};

export default Products;
