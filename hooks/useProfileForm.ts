// 🗂️ 5. hooks/useProfileForm.ts
import { ProfileImage } from "@/types";
import { validateProfileForm } from "@/utils/validators";
import { useCallback, useState } from "react";

export const useProfileForm = (user: any, t: any) => {
  const [formData, setFormData] = useState({
    name: user?.name || "",
    birthDay: user?.profile?.birth_day || "",
    email: user?.email || "",
    phoneNumber: user?.phone || "",
    gender: user?.profile?.gender || "",
  });

  const [profileImage, setProfileImage] = useState<ProfileImage | null>(null);
  const [validationErrors, setValidationErrors] = useState<{
    [key: string]: string | undefined;
  }>({});

  const updateFormData = useCallback(
    (field: string, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (validationErrors[field]) {
        setValidationErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [validationErrors]
  );

  const validateForm = useCallback(() => {
    const errors = validateProfileForm(formData, t);
    setValidationErrors(errors);
    return errors;
  }, [formData, t]);

  return {
    formData,
    profileImage,
    validationErrors,
    updateFormData,
    validateForm,
    setProfileImage,
  };
};
