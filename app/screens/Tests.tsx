import { PhoneField } from "@/components/Auth/PhoneField";
import React, { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";

const Tests = () => {
  // State
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const handlePhoneChange = useCallback(
    (raw: string, formatted: string) => {
      setForm((prev) => ({ ...prev, phone: formatted }));
    },
    [setForm]
  );

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      {/* Phone */}
      <View style={{ width: "80%" }}>
        <PhoneField
          title={"Phone Number"}
          value={form.phone.replace("+235", "")} // عرض الرقم بدون رمز البلد للمستخدم
          placeholder={"Enter your phone number"}
          handleChangeText={handlePhoneChange}
          showCountryCode
          formatNumber
          returnKeyType="next"
        />
      </View>
    </View>
  );
};

export default Tests;

const styles = StyleSheet.create({});
