import { Language } from "@/types";
import { Category } from "@/types/home";
import { Translations } from "@/types/product";
import { useMemo } from "react";
import { Dimensions } from "react-native";
import icons from "./icons";

export { icons };

// Language-specific error messages

// Options for the category dropdowns
export const categoryOptions = {
  category1: [
    {
      label: { ar: "الأجهزة", en: "Devices", fr: "Appareils" },
      value: "devices",
    },
    {
      label: { ar: "العقارات", en: "Real Estate", fr: "Immobilier" },
      value: "real_estate",
    },
    {
      label: { ar: "السيارات", en: "Cars", fr: "Voitures" },
      value: "cars",
    },
    {
      label: {
        ar: "أدوات منزلية",
        en: "Home Appliances",
        fr: "Électroménager",
      },
      value: "home_appliance",
    },
    {
      label: { ar: "اعمال", en: "Jobs", fr: "Emplois" },
      value: "jobs",
    },
    {
      label: {
        ar: "مستلزمات شخصية",
        en: "Personal Items",
        fr: "Articles Personnels",
      },
      value: "personal_items",
    },
  ],
  category2: {
    devices: [
      { label: { ar: "آيفون", en: "iPhone", fr: "iPhone" }, value: "iphone" },
      {
        label: { ar: "أندرويد", en: "Android", fr: "Android" },
        value: "android",
      },
      {
        label: { ar: "لابتوب", en: "Laptop", fr: "Ordinateur Portable" },
        value: "laptop",
      },
      { label: { ar: "تابلت", en: "Tablet", fr: "Tablette" }, value: "tablet" },
      {
        label: { ar: "ساعة ذكية", en: "Smartwatch", fr: "Montre Intelligente" },
        value: "smartwatch",
      },
    ],
    real_estate: [
      {
        label: { ar: "شقة", en: "Apartment", fr: "Appartement" },
        value: "apartment",
      },
      { label: { ar: "فيلا", en: "Villa", fr: "Villa" }, value: "villa" },
      { label: { ar: "مكتب", en: "Office", fr: "Bureau" }, value: "office" },
      { label: { ar: "أرض", en: "Land", fr: "Terrain" }, value: "land" },
      { label: { ar: "محل", en: "Shop", fr: "Magasin" }, value: "shop" },
    ],
    cars: [
      {
        label: { ar: "سيارة صغيرة", en: "Small Car", fr: "Petite Voiture" },
        value: "small_car",
      },
      {
        label: { ar: "سيارة كبيرة", en: "Big Car", fr: "Grande Voiture" },
        value: "big_car",
      },
      { label: { ar: "شاحنة", en: "Truck", fr: "Camion" }, value: "truck" },
      {
        label: { ar: "دراجة نارية", en: "Motorcycle", fr: "Moto" },
        value: "motorcycle",
      },
      { label: { ar: "SUV", en: "SUV", fr: "SUV" }, value: "suv" },
    ],
    home_appliance: [
      {
        label: { ar: "ثلاجة", en: "Fridge", fr: "Réfrigérateur" },
        value: "fridge",
      },
      {
        label: { ar: "غسالة", en: "Washing Machine", fr: "Machine à Laver" },
        value: "washing_machine",
      },
      {
        label: { ar: "مكيف", en: "Air Conditioner", fr: "Climatiseur" },
        value: "air_conditioner",
      },
      { label: { ar: "فرن", en: "Oven", fr: "Four" }, value: "oven" },
      {
        label: { ar: "مايكروويف", en: "Microwave", fr: "Micro-ondes" },
        value: "microwave",
      },
    ],
    jobs: [
      {
        label: { ar: "مهندس", en: "Engineer", fr: "Ingénieur" },
        value: "engineer",
      },
      {
        label: { ar: "محاسب", en: "Accountant", fr: "Comptable" },
        value: "accountant",
      },
      {
        label: {
          ar: "مطور برامج",
          en: "Software Developer",
          fr: "Développeur Logiciel",
        },
        value: "software_developer",
      },
      { label: { ar: "مدير", en: "Manager", fr: "Manager" }, value: "manager" },
      {
        label: { ar: "معلم", en: "Teacher", fr: "Enseignant" },
        value: "teacher",
      },
    ],
    personal_items: [
      {
        label: { ar: "ملابس", en: "Clothes", fr: "Vêtements" },
        value: "clothes",
      },
      { label: { ar: "أحذية", en: "Shoes", fr: "Chaussures" }, value: "shoes" },
      {
        label: { ar: "إكسسوارات", en: "Accessories", fr: "Accessoires" },
        value: "accessories",
      },
      { label: { ar: "حقائب", en: "Bags", fr: "Sacs" }, value: "bags" },
      {
        label: { ar: "مستحضرات تجميل", en: "Cosmetics", fr: "Cosmétiques" },
        value: "cosmetics",
      },
    ],
  },
  category3: {
    iphone: [
      {
        label: { ar: "آيفون X", en: "iPhone X", fr: "iPhone X" },
        value: "iphone_x",
      },
      {
        label: { ar: "آيفون 11", en: "iPhone 11", fr: "iPhone 11" },
        value: "iphone_11",
      },
      {
        label: { ar: "آيفون 12", en: "iPhone 12", fr: "iPhone 12" },
        value: "iphone_12",
      },
      {
        label: { ar: "آيفون 13", en: "iPhone 13", fr: "iPhone 13" },
        value: "iphone_13",
      },
    ],
    android: [
      {
        label: {
          ar: "سامسونج جالاكسي",
          en: "Samsung Galaxy",
          fr: "Samsung Galaxy",
        },
        value: "galaxy",
      },
      {
        label: { ar: "جوجل بيكسل", en: "Google Pixel", fr: "Google Pixel" },
        value: "pixel",
      },
      {
        label: { ar: "ون بلس", en: "OnePlus", fr: "OnePlus" },
        value: "oneplus",
      },
      { label: { ar: "شاومي", en: "Xiaomi", fr: "Xiaomi" }, value: "xiaomi" },
    ],
    laptop: [
      {
        label: { ar: "ماك بوك", en: "MacBook", fr: "MacBook" },
        value: "macbook",
      },
      {
        label: { ar: "ديل XPS", en: "Dell XPS", fr: "Dell XPS" },
        value: "xps",
      },
      {
        label: { ar: "إتش بي سبيكتر", en: "HP Spectre", fr: "HP Spectre" },
        value: "spectre",
      },
      {
        label: {
          ar: "لينوفو ثينك باد",
          en: "Lenovo ThinkPad",
          fr: "Lenovo ThinkPad",
        },
        value: "thinkpad",
      },
    ],
    tablet: [
      { label: { ar: "آيباد", en: "iPad", fr: "iPad" }, value: "ipad" },
      {
        label: { ar: "سامسونج تاب", en: "Samsung Tab", fr: "Samsung Tab" },
        value: "samsung_tab",
      },
      {
        label: {
          ar: "مايكروسوفت سيرفس",
          en: "Microsoft Surface",
          fr: "Microsoft Surface",
        },
        value: "surface",
      },
      {
        label: { ar: "لينوفو تاب", en: "Lenovo Tab", fr: "Lenovo Tab" },
        value: "lenovo_tab",
      },
    ],
    smartwatch: [
      {
        label: { ar: "ساعة آبل", en: "Apple Watch", fr: "Apple Watch" },
        value: "apple_watch",
      },
      {
        label: { ar: "ساعة جالاكسي", en: "Galaxy Watch", fr: "Galaxy Watch" },
        value: "galaxy_watch",
      },
      { label: { ar: "فيتبيت", en: "Fitbit", fr: "Fitbit" }, value: "fitbit" },
      { label: { ar: "جارمين", en: "Garmin", fr: "Garmin" }, value: "garmin" },
    ],
    apartment: [
      {
        label: { ar: "2 غرف نوم", en: "2 Bedrooms", fr: "2 Chambres" },
        value: "2_bedroom",
      },
      {
        label: { ar: "3 غرف نوم", en: "3 Bedrooms", fr: "3 Chambres" },
        value: "3_bedroom",
      },
      {
        label: { ar: "1 غرفة نوم", en: "1 Bedroom", fr: "1 Chambre" },
        value: "1_bedroom",
      },
    ],
    villa: [
      {
        label: { ar: "فيلا صغيرة", en: "Small Villa", fr: "Petite Villa" },
        value: "small_villa",
      },
      {
        label: { ar: "فيلا كبيرة", en: "Big Villa", fr: "Grande Villa" },
        value: "big_villa",
      },
      {
        label: { ar: "فيلا فاخرة", en: "Luxury Villa", fr: "Villa de Luxe" },
        value: "luxury_villa",
      },
    ],
    office: [
      {
        label: { ar: "مكتب صغير", en: "Small Office", fr: "Petit Bureau" },
        value: "small_office",
      },
      {
        label: { ar: "مكتب كبير", en: "Big Office", fr: "Grand Bureau" },
        value: "big_office",
      },
      {
        label: { ar: "مكتب مشترك", en: "Shared Office", fr: "Bureau Partagé" },
        value: "shared_office",
      },
    ],
    small_car: [
      {
        label: { ar: "تويوتا يارس", en: "Toyota Yaris", fr: "Toyota Yaris" },
        value: "yaris",
      },
      {
        label: { ar: "هوندا فيت", en: "Honda Fit", fr: "Honda Fit" },
        value: "fit",
      },
      {
        label: { ar: "هيونداي i10", en: "Hyundai i10", fr: "Hyundai i10" },
        value: "i10",
      },
    ],
    big_car: [
      {
        label: {
          ar: "تويوتا لاند كروزر",
          en: "Toyota Land Cruiser",
          fr: "Toyota Land Cruiser",
        },
        value: "land_cruiser",
      },
      {
        label: {
          ar: "شيفروليه تاهو",
          en: "Chevrolet Tahoe",
          fr: "Chevrolet Tahoe",
        },
        value: "tahoe",
      },
      {
        label: { ar: "نيسان أرمادا", en: "Nissan Armada", fr: "Nissan Armada" },
        value: "armada",
      },
    ],
    truck: [
      {
        label: { ar: "فورد F-150", en: "Ford F-150", fr: "Ford F-150" },
        value: "f150",
      },
      {
        label: { ar: "رام 1500", en: "Ram 1500", fr: "Ram 1500" },
        value: "ram_1500",
      },
      {
        label: {
          ar: "شيفروليه سيلفرادو",
          en: "Chevrolet Silverado",
          fr: "Chevrolet Silverado",
        },
        value: "silverado",
      },
    ],
    engineer: [
      {
        label: {
          ar: "مهندس كهرباء",
          en: "Electrical Engineer",
          fr: "Ingénieur Électrique",
        },
        value: "electrical_engineer",
      },
      {
        label: {
          ar: "مهندس مدني",
          en: "Civil Engineer",
          fr: "Ingénieur Civil",
        },
        value: "civil_engineer",
      },
      {
        label: {
          ar: "مهندس ميكانيكي",
          en: "Mechanical Engineer",
          fr: "Ingénieur Mécanique",
        },
        value: "mechanical_engineer",
      },
      {
        label: { ar: "مهندس معماري", en: "Architect", fr: "Architecte" },
        value: "architect",
      },
    ],
    accountant: [
      {
        label: {
          ar: "محاسب تكاليف",
          en: "Cost Accountant",
          fr: "Comptable des Coûts",
        },
        value: "cost_accountant",
      },
      {
        label: {
          ar: "محاسب إداري",
          en: "Management Accountant",
          fr: "Comptable de Gestion",
        },
        value: "management_accountant",
      },
      {
        label: {
          ar: "محاسب مالي",
          en: "Financial Accountant",
          fr: "Comptable Financier",
        },
        value: "financial_accountant",
      },
    ],
    software_developer: [
      {
        label: {
          ar: "مطور تطبيقات",
          en: "App Developer",
          fr: "Développeur d'Applications",
        },
        value: "app_developer",
      },
      {
        label: { ar: "مطور ويب", en: "Web Developer", fr: "Développeur Web" },
        value: "web_developer",
      },
      {
        label: {
          ar: "مطور واجهات",
          en: "Frontend Developer",
          fr: "Développeur Frontend",
        },
        value: "frontend_developer",
      },
      {
        label: {
          ar: "مطور خلفيات",
          en: "Backend Developer",
          fr: "Développeur Backend",
        },
        value: "backend_developer",
      },
    ],
    manager: [
      {
        label: {
          ar: "مدير مشروع",
          en: "Project Manager",
          fr: "Chef de Projet",
        },
        value: "project_manager",
      },
      {
        label: {
          ar: "مدير مبيعات",
          en: "Sales Manager",
          fr: "Responsable des Ventes",
        },
        value: "sales_manager",
      },
      {
        label: {
          ar: "مدير تسويق",
          en: "Marketing Manager",
          fr: "Responsable Marketing",
        },
        value: "marketing_manager",
      },
      {
        label: {
          ar: "مدير موارد بشرية",
          en: "HR Manager",
          fr: "Responsable RH",
        },
        value: "hr_manager",
      },
    ],
    teacher: [
      {
        label: {
          ar: "مدرس رياضيات",
          en: "Math Teacher",
          fr: "Professeur de Mathématiques",
        },
        value: "math_teacher",
      },
      {
        label: {
          ar: "مدرس علوم",
          en: "Science Teacher",
          fr: "Professeur de Sciences",
        },
        value: "science_teacher",
      },
      {
        label: {
          ar: "مدرس لغة عربية",
          en: "Arabic Teacher",
          fr: "Professeur d'Arabe",
        },
        value: "arabic_teacher",
      },
      {
        label: {
          ar: "مدرس إنجليزي",
          en: "English Teacher",
          fr: "Professeur d'Anglais",
        },
        value: "english_teacher",
      },
    ],
    clothes: [
      {
        label: { ar: "تيشيرت", en: "T-shirt", fr: "T-shirt" },
        value: "tshirt",
      },
      {
        label: { ar: "بنطلون", en: "Trousers", fr: "Pantalon" },
        value: "trousers",
      },
      { label: { ar: "قميص", en: "Shirt", fr: "Chemise" }, value: "shirt" },
      { label: { ar: "فستان", en: "Dress", fr: "Robe" }, value: "dress" },
    ],
    shoes: [
      {
        label: {
          ar: "حذاء رياضي",
          en: "Sports Shoes",
          fr: "Chaussures de Sport",
        },
        value: "sports_shoes",
      },
      {
        label: {
          ar: "حذاء رسمي",
          en: "Formal Shoes",
          fr: "Chaussures Habillées",
        },
        value: "formal_shoes",
      },
      {
        label: { ar: "حذاء صيفي", en: "Sandals", fr: "Sandales" },
        value: "sandals",
      },
      {
        label: { ar: "حذاء شتوي", en: "Winter Shoes", fr: "Bottes d'Hiver" },
        value: "winter_shoes",
      },
    ],
    accessories: [
      { label: { ar: "ساعة يد", en: "Watch", fr: "Montre" }, value: "watch" },
      {
        label: {
          ar: "نظارة شمسية",
          en: "Sunglasses",
          fr: "Lunettes de Soleil",
        },
        value: "sunglasses",
      },
      {
        label: { ar: "سوار", en: "Bracelet", fr: "Bracelet" },
        value: "bracelet",
      },
      { label: { ar: "خاتم", en: "Ring", fr: "Bague" }, value: "ring" },
    ],
    bags: [
      {
        label: { ar: "حقيبة يد", en: "Handbag", fr: "Sac à Main" },
        value: "handbag",
      },
      {
        label: { ar: "حقيبة ظهر", en: "Backpack", fr: "Sac à Dos" },
        value: "backpack",
      },
      {
        label: { ar: "حقيبة سفر", en: "Travel Bag", fr: "Sac de Voyage" },
        value: "travel_bag",
      },
      {
        label: { ar: "حقيبة رياضية", en: "Gym Bag", fr: "Sac de Sport" },
        value: "gym_bag",
      },
    ],
    cosmetics: [
      {
        label: { ar: "كريم أساس", en: "Foundation", fr: "Fond de Teint" },
        value: "foundation",
      },
      {
        label: { ar: "أحمر شفاه", en: "Lipstick", fr: "Rouge à Lèvres" },
        value: "lipstick",
      },
      {
        label: { ar: "ماسكارا", en: "Mascara", fr: "Mascara" },
        value: "mascara",
      },
      {
        label: { ar: "بودرة وجه", en: "Face Powder", fr: "Poudre Visage" },
        value: "face_powder",
      },
    ],
    land: [
      {
        label: {
          ar: "أرض سكنية",
          en: "Residential Land",
          fr: "Terrain Résidentiel",
        },
        value: "residential_land",
      },
      {
        label: {
          ar: "أرض تجارية",
          en: "Commercial Land",
          fr: "Terrain Commercial",
        },
        value: "commercial_land",
      },
      {
        label: {
          ar: "أرض زراعية",
          en: "Agricultural Land",
          fr: "Terrain Agricole",
        },
        value: "agricultural_land",
      },
      {
        label: {
          ar: "أرض صناعية",
          en: "Industrial Land",
          fr: "Terrain Industriel",
        },
        value: "industrial_land",
      },
    ],
    shop: [
      {
        label: {
          ar: "محل تجاري",
          en: "Commercial Shop",
          fr: "Boutique Commerciale",
        },
        value: "commercial_shop",
      },
      {
        label: { ar: "محل صغير", en: "Small Shop", fr: "Petite Boutique" },
        value: "small_shop",
      },
      {
        label: { ar: "محل كبير", en: "Large Shop", fr: "Grande Boutique" },
        value: "large_shop",
      },
      {
        label: {
          ar: "محل متعدد الأقسام",
          en: "Department Store",
          fr: "Grand Magasin",
        },
        value: "department_store",
      },
    ],
    fridge: [
      {
        label: {
          ar: "ثلاجة سامسونج",
          en: "Samsung Fridge",
          fr: "Réfrigérateur Samsung",
        },
        value: "samsung_fridge",
      },
      {
        label: { ar: "ثلاجة LG", en: "LG Fridge", fr: "Réfrigérateur LG" },
        value: "lg_fridge",
      },
      {
        label: {
          ar: "ثلاجة هيتاشي",
          en: "Hitachi Fridge",
          fr: "Réfrigérateur Hitachi",
        },
        value: "hitachi_fridge",
      },
      {
        label: {
          ar: "ثلاجة باناسونيك",
          en: "Panasonic Fridge",
          fr: "Réfrigérateur Panasonic",
        },
        value: "panasonic_fridge",
      },
    ],
    washing_machine: [
      {
        label: {
          ar: "غسالة سامسونج",
          en: "Samsung Washing Machine",
          fr: "Lave-linge Samsung",
        },
        value: "samsung_washing_machine",
      },
      {
        label: {
          ar: "غسالة LG",
          en: "LG Washing Machine",
          fr: "Lave-linge LG",
        },
        value: "lg_washing_machine",
      },
      {
        label: {
          ar: "غسالة هيتاشي",
          en: "Hitachi Washing Machine",
          fr: "Lave-linge Hitachi",
        },
        value: "hitachi_washing_machine",
      },
      {
        label: {
          ar: "غسالة باناسونيك",
          en: "Panasonic Washing Machine",
          fr: "Lave-linge Panasonic",
        },
        value: "panasonic_washing_machine",
      },
    ],
    air_conditioner: [
      {
        label: {
          ar: "مكيف سامسونج",
          en: "Samsung AC",
          fr: "Climatiseur Samsung",
        },
        value: "samsung_ac",
      },
      {
        label: { ar: "مكيف LG", en: "LG AC", fr: "Climatiseur LG" },
        value: "lg_ac",
      },
      {
        label: {
          ar: "مكيف هيتاشي",
          en: "Hitachi AC",
          fr: "Climatiseur Hitachi",
        },
        value: "hitachi_ac",
      },
      {
        label: {
          ar: "مكيف باناسونيك",
          en: "Panasonic AC",
          fr: "Climatiseur Panasonic",
        },
        value: "panasonic_ac",
      },
    ],
    oven: [
      {
        label: { ar: "فرن سامسونج", en: "Samsung Oven", fr: "Four Samsung" },
        value: "samsung_oven",
      },
      {
        label: { ar: "فرن LG", en: "LG Oven", fr: "Four LG" },
        value: "lg_oven",
      },
      {
        label: { ar: "فرن هيتاشي", en: "Hitachi Oven", fr: "Four Hitachi" },
        value: "hitachi_oven",
      },
      {
        label: {
          ar: "فرن باناسونيك",
          en: "Panasonic Oven",
          fr: "Four Panasonic",
        },
        value: "panasonic_oven",
      },
    ],
    microwave: [
      {
        label: {
          ar: "مايكروويف سامسونج",
          en: "Samsung Microwave",
          fr: "Micro-ondes Samsung",
        },
        value: "samsung_microwave",
      },
      {
        label: { ar: "مايكروويف LG", en: "LG Microwave", fr: "Micro-ondes LG" },
        value: "lg_microwave",
      },
      {
        label: {
          ar: "مايكروويف هيتاشي",
          en: "Hitachi Microwave",
          fr: "Micro-ondes Hitachi",
        },
        value: "hitachi_microwave",
      },
      {
        label: {
          ar: "مايكروويف باناسونيك",
          en: "Panasonic Microwave",
          fr: "Micro-ondes Panasonic",
        },
        value: "panasonic_microwave",
      },
    ],
  },
} as any;

export const uuidMap = {
  // Category 1 (Main Categories)
  devices: "1b2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d",
  real_estate: "2a3c4d5e-6f7a-8b9c-0d1e-2f3a4b5c6d7e",
  cars: "3a4d5e6f-7a8b-9c0d-1e2f-3a4b5c6d7e8f",
  home_appliance: "4a5e6f7a-8b9c-0d1e-2f3a-4b5c6d7e8f9a",
  jobs: "5f6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b",
  personal_items: "6f7a8b9c-0d1e-2f3a-4b5c-6d7e8f9a0b1d",

  // Category 2 - Devices
  iphone: "7a8b9c0d-1e2f-3a4b-5c6d-7e8f9a0b1c2d",
  android: "8b9c0d1e-2f3a-4b5c-6d7e-8f9a0b1c2d3e",
  laptop: "9c0d1e2f-3a4b-5c6d-7e8f-9a0b1c2d3e4f",
  tablet: "0d1e2f3a-4b5c-6d7e-8f9a-0b1c2d3e4f5a",
  smartwatch: "1e2f3a4b-5c6d-7e8f-9a0b-1c2d3e4f5a6b",

  // Category 2 - Real Estate
  apartment: "2f3a4b5c-6d7e-8f9a-0b1c-2d3e4f5a6b7c",
  villa: "3a4b5c6d-7e8f-9a0b-1c2d-3e4f5a6b7c8d",
  office: "4b5c6d7e-8f9a-0b1c-2d3e-4f5a6b7c8d9e",
  land: "5c6d7e8f-9a0b-1c2d-3e4f-5a6b7c8d9e0f",
  shop: "6d7e8f9a-0b1c-2d3e-4f5a-6b7c8d9e0f1a",

  // Category 2 - Cars
  small_car: "7e8f9a0b-1c2d-3e4f-5a6b-7c8d9e0f1a2b",
  big_car: "8f9a0b1c-2d3e-4f5a-6b7c-8d9e0f1a2b3c",
  truck: "9a0b1c2d-3e4f-5a6b-7c8d-9e0f1a2b3c4d",
  motorcycle: "0b1c2d3e-4f5a-6b7c-8d9e-0f1a2b3c4d5e",
  suv: "1c2d3e4f-5a6b-7c8d-9e0f-1a2b3c4d5e6f",

  // Category 2 - Home Appliances
  fridge: "2d3e4f5a-6b7c-8d9e-0f1a-2b3c4d5e6f7a",
  washing_machine: "3e4f5a6b-7c8d-9e0f-1a2b-3c4d5e6f7a8b",
  air_conditioner: "4f5a6b7c-8d9e-0f1a-2b3c-4d5e6f7a8b9c",
  oven: "5a6b7c8d-9e0f-1a2b-3c4d-5e6f7a8b9c0d",
  microwave: "6b7c8d9e-0f1a-2b3c-4d5e-6f7a8b9c0d1e",

  // Category 2 - Jobs
  engineer: "7c8d9e0f-1a2b-3c4d-5e6f-7a8b9c0d1e2f",
  accountant: "8d9e0f1a-2b3c-4d5e-6f7a-8b9c0d1e2f3a",
  software_developer: "9e0f1a2b-3c4d-5e6f-7a8b-9c0d1e2f3a4b",
  manager: "0f1a2b3c-4d5e-6f7a-8b9c-0d1e2f3a4b5c",
  teacher: "1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d",

  // Category 2 - Personal Items
  clothes: "2b3c4d5e-6f7a-8b9c-0d1e-2f3a4b5c6d7e",
  shoes: "3c4d5e6f-7a8b-9c0d-1e2f-3a4b5c6d7e8f",
  accessories: "4d5e6f7a-8b9c-0d1e-2f3a-4b5c6d7e8f9a",
  bags: "5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b",
  cosmetics: "6f7a8b9c-0d1e-2f3a-4b5c-6d7e8f9a0b1c",

  // Category 3 - iPhone Models
  iphone_x: "00000000-0000-0000-0000-000000000001",
  iphone_11: "00000000-0000-0000-0000-000000000002",
  iphone_12: "00000000-0000-0000-0000-000000000003",
  iphone_13: "00000000-0000-0000-0000-000000000004",

  // Category 3 - Android Brands
  galaxy: "00000000-0000-0000-0000-000000000005",
  pixel: "00000000-0000-0000-0000-000000000006",
  oneplus: "00000000-0000-0000-0000-000000000007",
  xiaomi: "00000000-0000-0000-0000-000000000008",

  // Category 3 - Laptop Brands
  macbook: "00000000-0000-0000-0000-000000000009",
  xps: "00000000-0000-0000-0000-000000000010",
  spectre: "00000000-0000-0000-0000-000000000011",
  thinkpad: "00000000-0000-0000-0000-000000000012",

  // Category 3 - Tablet Brands
  ipad: "00000000-0000-0000-0000-000000000013",
  samsung_tab: "00000000-0000-0000-0000-000000000014",
  surface: "00000000-0000-0000-0000-000000000015",
  lenovo_tab: "00000000-0000-0000-0000-000000000016",

  // Category 3 - Smartwatch Brands
  apple_watch: "00000000-0000-0000-0000-000000000017",
  galaxy_watch: "00000000-0000-0000-0000-000000000018",
  fitbit: "00000000-0000-0000-0000-000000000019",
  garmin: "00000000-0000-0000-0000-000000000020",

  // Category 3 - Apartment Types
  "1_bedroom": "00000000-0000-0000-0000-000000000021",
  "2_bedroom": "00000000-0000-0000-0000-000000000022",
  "3_bedroom": "00000000-0000-0000-0000-000000000023",

  // Category 3 - Villa Types
  small_villa: "00000000-0000-0000-0000-000000000024",
  big_villa: "00000000-0000-0000-0000-000000000025",
  luxury_villa: "00000000-0000-0000-0000-000000000026",

  // Category 3 - Office Types
  small_office: "00000000-0000-0000-0000-000000000027",
  big_office: "00000000-0000-0000-0000-000000000028",
  shared_office: "00000000-0000-0000-0000-000000000029",

  // Category 3 - Land Types
  residential_land: "00000000-0000-0000-0000-000000000030",
  commercial_land: "00000000-0000-0000-0000-000000000031",
  agricultural_land: "00000000-0000-0000-0000-000000000032",
  industrial_land: "00000000-0000-0000-0000-000000000033",

  // Category 3 - Shop Types
  commercial_shop: "00000000-0000-0000-0000-000000000034",
  small_shop: "00000000-0000-0000-0000-000000000035",
  large_shop: "00000000-0000-0000-0000-000000000036",
  department_store: "00000000-0000-0000-0000-000000000037",

  // Category 3 - Small Car Models
  yaris: "00000000-0000-0000-0000-000000000038",
  fit: "00000000-0000-0000-0000-000000000039",
  i10: "00000000-0000-0000-0000-000000000040",

  // Category 3 - Big Car Models
  land_cruiser: "00000000-0000-0000-0000-000000000041",
  tahoe: "00000000-0000-0000-0000-000000000042",
  armada: "00000000-0000-0000-0000-000000000043",

  // Category 3 - Truck Models
  f150: "00000000-0000-0000-0000-000000000044",
  ram_1500: "00000000-0000-0000-0000-000000000045",
  silverado: "00000000-0000-0000-0000-000000000046",

  // Category 3 - Engineer Types
  electrical_engineer: "00000000-0000-0000-0000-000000000047",
  civil_engineer: "00000000-0000-0000-0000-000000000048",
  mechanical_engineer: "00000000-0000-0000-0000-000000000049",
  architect: "00000000-0000-0000-0000-000000000050",

  // Category 3 - Accountant Types
  cost_accountant: "00000000-0000-0000-0000-000000000051",
  management_accountant: "00000000-0000-0000-0000-000000000052",
  financial_accountant: "00000000-0000-0000-0000-000000000053",

  // Category 3 - Software Developer Types
  app_developer: "00000000-0000-0000-0000-000000000054",
  web_developer: "00000000-0000-0000-0000-000000000055",
  frontend_developer: "00000000-0000-0000-0000-000000000056",
  backend_developer: "00000000-0000-0000-0000-000000000057",

  // Category 3 - Manager Types
  project_manager: "00000000-0000-0000-0000-000000000058",
  sales_manager: "00000000-0000-0000-0000-000000000059",
  marketing_manager: "00000000-0000-0000-0000-000000000060",
  hr_manager: "00000000-0000-0000-0000-000000000061",

  // Category 3 - Teacher Types
  math_teacher: "00000000-0000-0000-0000-000000000062",
  science_teacher: "00000000-0000-0000-0000-000000000063",
  arabic_teacher: "00000000-0000-0000-0000-000000000064",
  english_teacher: "00000000-0000-0000-0000-000000000065",

  // Category 3 - Clothes Types
  tshirt: "00000000-0000-0000-0000-000000000066",
  trousers: "00000000-0000-0000-0000-000000000067",
  shirt: "00000000-0000-0000-0000-000000000068",
  dress: "00000000-0000-0000-0000-000000000069",

  // Category 3 - Shoe Types
  sports_shoes: "00000000-0000-0000-0000-000000000070",
  formal_shoes: "00000000-0000-0000-0000-000000000071",
  sandals: "00000000-0000-0000-0000-000000000072",
  winter_shoes: "00000000-0000-0000-0000-000000000073",

  // Category 3 - Accessory Types
  watch: "00000000-0000-0000-0000-000000000074",
  sunglasses: "00000000-0000-0000-0000-000000000075",
  bracelet: "00000000-0000-0000-0000-000000000076",
  ring: "00000000-0000-0000-0000-000000000077",

  // Category 3 - Bag Types
  handbag: "00000000-0000-0000-0000-000000000078",
  backpack: "00000000-0000-0000-0000-000000000079",
  travel_bag: "00000000-0000-0000-0000-000000000080",
  gym_bag: "00000000-0000-0000-0000-000000000081",

  // Category 3 - Cosmetic Types
  foundation: "00000000-0000-0000-0000-000000000082",
  lipstick: "00000000-0000-0000-0000-000000000083",
  mascara: "00000000-0000-0000-0000-000000000084",
  face_powder: "00000000-0000-0000-0000-000000000085",

  // Category 3 - Home Appliance Brands - Fridge
  samsung_fridge: "00000000-0000-0000-0000-000000000086",
  lg_fridge: "00000000-0000-0000-0000-000000000087",
  hitachi_fridge: "00000000-0000-0000-0000-000000000088",
  panasonic_fridge: "00000000-0000-0000-0000-000000000089",

  // Category 3 - Home Appliance Brands - Washing Machine
  samsung_washing_machine: "00000000-0000-0000-0000-000000000090",
  lg_washing_machine: "00000000-0000-0000-0000-000000000091",
  hitachi_washing_machine: "00000000-0000-0000-0000-000000000092",
  panasonic_washing_machine: "00000000-0000-0000-0000-000000000093",

  // Category 3 - Home Appliance Brands - Air Conditioner
  samsung_ac: "00000000-0000-0000-0000-000000000094",
  lg_ac: "00000000-0000-0000-0000-000000000095",
  hitachi_ac: "00000000-0000-0000-0000-000000000096",
  panasonic_ac: "00000000-0000-0000-0000-000000000097",

  // Category 3 - Home Appliance Brands - Oven
  samsung_oven: "00000000-0000-0000-0000-000000000098",
  lg_oven: "00000000-0000-0000-0000-000000000099",
  hitachi_oven: "00000000-0000-0000-0000-000000000100",
  panasonic_oven: "00000000-0000-0000-0000-000000000101",

  // Category 3 - Home Appliance Brands - Microwave
  samsung_microwave: "00000000-0000-0000-0000-000000000102",
  lg_microwave: "00000000-0000-0000-0000-000000000103",
  hitachi_microwave: "00000000-0000-0000-0000-000000000104",
  panasonic_microwave: "00000000-0000-0000-0000-000000000105",
} as any;

export const chadCities = [
  {
    label: { ar: "انجمينا", en: "N'Djamena", fr: "N'Djamena" },
    value: "n_djamena",
  },
  { label: { ar: "موندو", en: "Moundou", fr: "Moundou" }, value: "moundou" },
  { label: { ar: "أبشي", en: "Abéché", fr: "Abéché" }, value: "abéché" },
  { label: { ar: "سار", en: "Sarh", fr: "Sarh" }, value: "sarh" },
  {
    label: { ar: "أم التيمان", en: "Am Timane", fr: "Am Timane" },
    value: "am_timane",
  },
  { label: { ar: "بونغور", en: "Bongor", fr: "Bongor" }, value: "bongor" },
  { label: { ar: "كوكسري", en: "Koumra", fr: "Koumra" }, value: "koumra" },
  { label: { ar: "بيرا", en: "Pala", fr: "Pala" }, value: "pala" },
  { label: { ar: "دوما", en: "Doba", fr: "Doba" }, value: "doba" },
  {
    label: { ar: "فايا لارجو", en: "Faya Largeau", fr: "Faya Largeau" },
    value: "faya_largeau",
  },
  {
    label: { ar: "أم جرس", en: "Oum Hadjer", fr: "Oum Hadjer" },
    value: "oum_hadjer",
  },
  { label: { ar: "بيليتن", en: "Bilia", fr: "Bilia" }, value: "bilia" },
  { label: { ar: "أدو", en: "Adoo", fr: "Adoo" }, value: "adoo" },
  { label: { ar: "دغالا", en: "Dogla", fr: "Dogla" }, value: "dogla" },
  { label: { ar: "جويل", en: "Guel", fr: "Guel" }, value: "guel" },
  {
    label: { ar: "موسورو", en: "Moussoro", fr: "Moussoro" },
    value: "moussoro",
  },
  {
    label: { ar: "بطلحا", en: "Batangafo", fr: "Batangafo" },
    value: "batangafo",
  },
  { label: { ar: "موزوغوي", en: "Mozogo", fr: "Mozogo" }, value: "mozogo" },
  { label: { ar: "بيبي", en: "Bebe", fr: "Bebe" }, value: "bebe" },
  { label: { ar: "ماو", en: "Mao", fr: "Mao" }, value: "mao" },
  { label: { ar: "بباوا", en: "Baboua", fr: "Baboua" }, value: "baboua" },
];

export const CategoryUUIDs = {
  devices: "1b2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d",
  real_estate: "2a3c4d5e-6f7a-8b9c-0d1e-2f3a4b5c6d7e",
  cars: "3a4d5e6f-7a8b-9c0d-1e2f-3a4b5c6d7e8f",
  home_appliance: "4a5e6f7a-8b9c-0d1e-2f3a-4b5c6d7e8f9a",
  jobs: "5f6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b",
  personal_items: "6f7a8b9c-0d1e-2f3a-4b5c-6d7e8f9a0b1d",
} as const;

export type CategoryKey = keyof typeof CategoryUUIDs;

export function getCategoryByUUID(uuid: string): CategoryKey | undefined {
  return (Object.keys(CategoryUUIDs) as CategoryKey[]).find(
    (key) => CategoryUUIDs[key] === uuid
  );
}

export function getCategoryLabelFromUUID(
  uuid: string,
  lang: "ar" | "en" | "fr"
): string {
  const key = getCategoryByUUID(uuid || "");
  if (!key) return "Unknown";

  const categoryItem = categoryOptions.category1.find(
    (item: any) => item.value === key
  );
  return categoryItem?.label?.[lang] ?? "Unknown";
}

// Function to format time difference as localized text
export const formatTimeAgoLocalized = (
  timestamp: string | number | Date,
  lang: Language = "en"
): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  const translations: Record<Language, Translations> = {
    en: {
      seconds: "seconds ago",
      minute: "minute ago",
      minutes: "minutes ago",
      hour: "hour ago",
      hours: "hours ago",
      day: "day ago",
      days: "days ago",
      week: "week ago",
      weeks: "weeks ago",
      month: "month ago",
      months: "months ago",
      year: "year ago",
      years: "years ago",
    },
    ar: {
      seconds: "ثانية مضت",
      minute: "دقيقة مضت",
      minutes: "دقائق مضت",
      hour: "ساعة مضت",
      hours: "ساعات مضت",
      day: "يوم مضى",
      days: "أيام مضت",
      week: "أسبوع مضى",
      weeks: "أسابيع مضت",
      month: "شهر مضى",
      months: "أشهر مضت",
      year: "سنة مضت",
      years: "سنوات مضت",
    },
    fr: {
      seconds: "il y a secondes",
      minute: "il y a une minute",
      minutes: "il y a minutes",
      hour: "il y a une heure",
      hours: "il y a heures",
      day: "il y a un jour",
      days: "il y a jours",
      week: "il y a une semaine",
      weeks: "il y a semaines",
      month: "il y a un mois",
      months: "il y a mois",
      year: "il y a un an",
      years: "il y a ans",
    },
  };

  const t = translations[lang] || translations.en; // Fallback to English

  if (diffInSeconds < 60) {
    return `${diffInSeconds} ${t.seconds}`;
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} ${minutes > 1 ? t.minutes : t.minute}`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} ${hours > 1 ? t.hours : t.hour}`;
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} ${days > 1 ? t.days : t.day}`;
  } else if (diffInSeconds < 2592000) {
    const weeks = Math.floor(diffInSeconds / 604800);
    return `${weeks} ${weeks > 1 ? t.weeks : t.week}`;
  } else if (diffInSeconds < 31536000) {
    const months = Math.floor(diffInSeconds / 2592000);
    return `${months} ${months > 1 ? t.months : t.month}`;
  } else {
    const years = Math.floor(diffInSeconds / 31536000);
    return `${years} ${years > 1 ? t.years : t.year}`;
  }
};

export function formatRelativeTime(dateString: string) {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "الآن";
  if (minutes < 60) return `${minutes} دقيقة`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ساعة`;
  const days = Math.floor(hours / 24);
  return `${days} يوم`;
}

// Function to format view counts with suffixes
export const formatViews = (views: number, lang: Language = "en"): string => {
  if (views < 0) return "0";

  const thresholds = [
    { value: 1_000_000, suffix: { en: "M", ar: "م", fr: "M" } }, // Million
    { value: 1_000, suffix: { en: "k", ar: "ألف", fr: "k" } }, // Thousand
  ];

  for (const threshold of thresholds) {
    if (views >= threshold.value) {
      const formatted = (views / threshold.value)
        .toFixed(1)
        .replace(/\.0$/, ""); // Remove trailing ".0"
      const suffix = threshold.suffix[lang] || threshold.suffix["en"]; // Default to English
      return `${formatted}${suffix}`;
    }
  }

  return views?.toString(); // Return raw number if below 1k
};

// في أعلى الملف (أو ملف خاص للثوابت)
export const MESSAGE_STATUS = {
  PENDING: "pending",
  SENT: "sent",
  FAILED: "failed",
} as const;

export const MESSAGE_TYPE = {
  TEXT: "text",
  IMAGE: "image",
  VIDEO: "video",
  AUDIO: "audio",
} as const;

export type MessageType = (typeof MESSAGE_TYPE)[keyof typeof MESSAGE_TYPE];

export const THEME = {
  COLORS: {
    primary: "#FF6E4E",
    secondary: "#FF8A70",
    accent: "#FFA692",
    background: "#FAFAFA",
    textDark: "#010035",
    textLight: "#707070",
    white: "#FFFFFF",
    border: "#E0E0E0",
    success: "#22C55E",
    error: "#EF4444",
  },
  SPACING: {
    xs: 2,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 24,
  },
  FONT_SIZE: {
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
  },
  BORDER_RADIUS: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
};

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Responsive dimension helpers (memoized)
export const useResponsive = () => {
  return useMemo(
    () => ({
      width: (percentage: number) => SCREEN_WIDTH * (percentage / 100),
      height: (percentage: number) => SCREEN_HEIGHT * (percentage / 100),
      fontSize: (size: number) =>
        Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) * (size / 375),
    }),
    []
  );
};

export // ✅ ثابت خارج المكون لمنع إعادة إنشاءه
const CATEGORIES: Category[] = [
  {
    id: 1,
    imageUrl: icons.devices,
    title: { ar: "الأجهزة", en: "Devices", fr: "Appareils" },
    category: "devices",
  },
  {
    id: 2,
    imageUrl: icons.real_estate,
    title: { ar: "العقارات", en: "Real Estate", fr: "Immobilier" },
    category: "real_estate",
  },
  {
    id: 3,
    imageUrl: icons.cars,
    title: { ar: "السيارات", en: "Cars", fr: "Voitures" },
    category: "cars",
  },
  {
    id: 4,
    imageUrl: icons.home_appliance,
    title: { ar: "أدوات منزلية", en: "Home Appliances", fr: "Électroménager" },
    category: "home_appliance",
  },
  {
    id: 5,
    imageUrl: icons.jobs,
    title: { ar: "اعمال", en: "Jobs", fr: "Emplois" },
    category: "jobs",
  },
  {
    id: 6,
    imageUrl: icons.personal_items,
    title: {
      ar: "مستلزمات",
      en: "Personal Items",
      fr: "Articles Personnels",
    },
    category: "personal_items",
  },
];

export const isTextRTL = (text: string): boolean => {
  // إزالة الفراغات من البداية والنهاية
  const trimmed = text.trim();

  // لو ما في محتوى، اعتبره LTR
  if (!trimmed) return false;

  // تجاهل الرموز والأرقام وحروف لاتينية في البداية
  const firstSignificantChar = trimmed
    .split("")
    .find((char) =>
      /[^\s0-9a-zA-Z.,?!@#$%^&*()_\-+=:;"'<>{}[\]|\\/]/.test(char)
    );

  // لو ما وجدنا حرف "فعلي" غير رموز، نعتبره LTR
  if (!firstSignificantChar) return false;

  // تحقق هل هو حرف عربي
  return /[\u0600-\u06FF]/.test(firstSignificantChar);
};
