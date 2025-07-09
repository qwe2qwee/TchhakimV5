// 🗂️ 2. utils/validators.ts
export const validateProfileForm = (
  formData: any,
  t: any
): { [key: string]: string } => {
  const errors: { [key: string]: string } = {};

  if (!formData.name.trim()) {
    errors.name = t.nameRequired;
  } else if (formData.name.trim().length < 2) {
    errors.name = t.nameMinLength;
  }

  if (!formData.email.trim()) {
    errors.email = t.emailInvalid;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = t.emailInvalid;
  }

  if (
    formData.phoneNumber &&
    !/^\+?\d{7,15}$/.test(formData.phoneNumber.replace(/\s/g, ""))
  ) {
    errors.phoneNumber = t.phoneInvalid || "رقم الجوال غير صالح";
  }

  return errors;
};
