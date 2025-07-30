import BirthdayPicker from "@/components/EditPage/BirthdayPicker";
import CustomInputP from "@/components/EditPage/CustomInputP";
import GenderSelection from "@/components/EditPage/GenderSelection";
import { Language } from "@/types";
import React from "react";
import CustomPhoneInput from "./CustomPhoneInput";

interface Props {
  formData: {
    name: string;
    email: string;
    phoneNumber: string;
    birthDay: string;
    gender: string;
  };
  validationErrors: {
    name?: string;
    email?: string;
    phone?: string;
  };
  language: Language;
  onChangeField: (field: string, value: string) => void;
  onDateChange: (date: Date) => void;
  onGenderChange: (gender: string) => void;
}

const ProfileFormFields: React.FC<Props> = ({
  formData,
  validationErrors,
  language,
  onChangeField,
  onDateChange,
  onGenderChange,
}) => {
  return (
    <>
      <CustomInputP
        value={formData.name}
        type="p"
        lang={language}
        onChangeText={(text: string) => onChangeField("name", text)}
        placeholder="Name"
      />

      <CustomInputP
        type="p"
        value={formData.email}
        edit={false}
        lang={language}
        onChangeText={(text: string) => onChangeField("email", text)}
        placeholder="Email"
        keyboardType="email-address"
      />
      <CustomPhoneInput
        value={formData.phoneNumber}
        lang={language}
        onChangeText={(text: string) => onChangeField("phoneNumber", text)}
        placeholder="Phone"
        keyboardType="phone-pad"
      />
      <BirthdayPicker
        birthDay={formData.birthDay}
        onDateChange={onDateChange}
        lang={language}
      />
      <GenderSelection
        onGenderChange={onGenderChange}
        selectedGender={formData.gender}
        lang={language}
      />
    </>
  );
};

export default ProfileFormFields;
