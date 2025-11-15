# تشكيم (Tchakim) 📱

<div dir="rtl">

## نظرة عامة

تشكيم هو تطبيق سوق إلكتروني شامل يتيح للمستخدمين بيع وشراء المنتجات بسهولة وأمان. التطبيق مبني باستخدام Expo و React Native ويعمل على منصات iOS و Android و Web.

## ✨ الميزات الرئيسية

### للمستخدمين
- 🛍️ **تصفح المنتجات**: استعراض المنتجات حسب الفئات والمواقع
- 🔍 **البحث المتقدم**: بحث ذكي عن المنتجات بالعنوان، الوصف، والموقع
- 📸 **رفع المنتجات**: إمكانية رفع المنتجات مع صور متعددة (حتى 15 صورة للاشتراك المميز)
- 💬 **نظام المحادثات**: التواصل المباشر بين البائعين والمشترين
- ❤️ **الإعجابات والمفضلة**: حفظ المنتجات المفضلة للرجوع إليها لاحقاً
- 👤 **الملف الشخصي**: إدارة الحساب الشخصي والمنتجات
- 🔔 **الإشعارات**: تنبيهات فورية للرسائل والعروض الجديدة
- 🌍 **تحديد الموقع**: اختيار المدينة والحي لعرض المنتجات القريبة

### نظام الاشتراكات
التطبيق يدعم ثلاثة أنواع من الاشتراكات:

| الخطة | السعر | عدد المنتجات | عدد الصور | الميزات الإضافية |
|------|-------|-------------|-----------|-----------------|
| **مجاني** | 0 ريال | 3 منتجات | 5 صور/منتج | - |
| **أساسي** | 29.99 ريال/شهر | 6 منتجات | 10 صور/منتج | دعم فني، تحليلات |
| **مميز** | 99.99 ريال/شهر | 6 منتجات | 15 صور/منتج | جميع ميزات الأساسي + منتجات مميزة |

### التقنيات المستخدمة

#### Frontend
- **React Native** (0.81.4) - إطار العمل الأساسي
- **Expo** (54.0.7) - منصة التطوير والبناء
- **Expo Router** (6.0.5) - نظام التوجيه المبني على الملفات
- **TypeScript** (5.9.2) - لغة البرمجة
- **NativeWind** (4.1.23) - TailwindCSS لـ React Native
- **Zustand** (5.0.5) - إدارة الحالة
- **React Query** (5.81.2) - إدارة البيانات وال cache

#### Backend & Services
- **Supabase** (2.50.0) - قاعدة البيانات والمصادقة
- **AWS SDK** (2.1692.0) - خدمات التخزين السحابي
- **Axios** (1.10.0) - طلبات HTTP

#### UI Components & Libraries
- **Lucide React Native** - الأيقونات
- **React Native Reanimated** - الحركات والانيميشن
- **React Native Gesture Handler** - معالجة اللمس
- **React Native Modal** - النوافذ المنبثقة
- **React Native Skeleton Placeholder** - حالات التحميل

#### Media & Files
- **Expo Image Picker** - اختيار الصور والفيديوهات
- **Expo Image Manipulator** - تحرير الصور
- **Expo AV / Audio** - التسجيل الصوتي والفيديو
- **Expo File System** - إدارة الملفات

## 📋 المتطلبات

- **Node.js** >= 18.x
- **npm** أو **yarn** أو **pnpm**
- **Expo CLI** (يتم تثبيته تلقائياً)
- **iOS Simulator** (للتطوير على iOS - macOS فقط)
- **Android Studio** (للتطوير على Android)
- **Expo Go** (اختياري - للتجربة السريعة)

## 🚀 البدء السريع

### 1. استنساخ المشروع

```bash
git clone https://github.com/qwe2qwee/TchhakimV5.git
cd TchhakimV5
```

### 2. تثبيت الحزم

```bash
npm install
```

### 3. إعداد ملفات البيئة

أنشئ ملف `.env` في المجلد الرئيسي:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# AWS Configuration (اختياري)
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=your_aws_region

# Other Configurations
EXPO_PUBLIC_API_URL=your_api_url
```

### 4. تشغيل التطبيق

```bash
# تشغيل على جميع المنصات
npm start

# تشغيل على Android
npm run android

# تشغيل على iOS
npm run ios

# تشغيل على الويب
npm run web
```

## 📁 هيكل المشروع

```
TchhakimV5/
├── app/                          # صفحات التطبيق (Expo Router)
│   ├── (auth)/                  # صفحات المصادقة
│   ├── (tabs)/                  # صفحات التنقل السفلي
│   ├── screens/                 # الشاشات الإضافية
│   ├── _layout.tsx              # Layout الرئيسي
│   └── modal.tsx                # الشاشات المنبثقة
├── components/                   # المكونات القابلة لإعادة الاستخدام
├── constants/                    # الثوابت والإعدادات
├── hooks/                        # React Hooks المخصصة
├── lib/                          # المكتبات والوظائف المساعدة
├── stores/                       # Zustand stores
├── types/                        # TypeScript types
├── utils/                        # الوظائف المساعدة
├── assets/                       # الصور والموارد
├── supaDb/                       # ملفات قاعدة البيانات
├── app.json                      # إعدادات Expo
├── tailwind.config.js           # إعدادات TailwindCSS
└── package.json                  # الحزم والاعتماديات
```

## 🗄️ قاعدة البيانات

التطبيق يستخدم **Supabase** كقاعدة بيانات PostgreSQL مع الجداول التالية:

- `users` - بيانات المستخدمين
- `products` - المنتجات المعروضة
- `categories` - فئات المنتجات
- `subscriptions` - اشتراكات المستخدمين
- `subscription_plans` - خطط الاشتراك
- `messages` - رسائل المحادثات
- `favorites` - المنتجات المفضلة

للمزيد من التفاصيل، راجع ملفات:
- `الداتابيس حق تشكم.txt`
- `نظام الاشتراكات.txt`
- `نظام الداتابايس.txt`

## 🔐 الصلاحيات المطلوبة

### Android
- الكاميرا (التقاط الصور)
- الميكروفون (التسجيل الصوتي)
- الوصول للملفات (قراءة/كتابة)
- الموقع الجغرافي
- الإنترنت

### iOS
- الكاميرا (التقاط الصور)
- مكتبة الصور (اختيار الصور)
- الميكروفون (التسجيل الصوتي)
- الموقع الجغرافي

## 🛠️ السكريبتات المتاحة

```bash
# تشغيل التطبيق في وضع التطوير
npm start

# تشغيل على Android
npm run android

# تشغيل على iOS
npm run ios

# تشغيل على الويب
npm run web

# فحص الأكواد
npm run lint

# إعادة تعيين المشروع
npm run reset-project
```

## 📦 البناء والنشر

التطبيق مُعد للنشر باستخدام **Expo Application Services (EAS)**:

```bash
# تثبيت EAS CLI
npm install -g eas-cli

# تسجيل الدخول
eas login

# بناء للإنتاج
eas build --platform all

# رفع تحديث OTA
eas update
```

إعدادات البناء موجودة في ملف `eas.json`.

## 🌍 دعم اللغات

التطبيق يدعم حالياً:
- العربية (الافتراضية)
- الإنجليزية

## 🤝 المساهمة

نرحب بمساهماتك! إذا كنت ترغب في المساهمة:

1. Fork المشروع
2. أنشئ فرع جديد (`git checkout -b feature/AmazingFeature`)
3. Commit التغييرات (`git commit -m 'Add some AmazingFeature'`)
4. Push للفرع (`git push origin feature/AmazingFeature`)
5. افتح Pull Request

## 📝 الترخيص

هذا المشروع خاص ومملوك لـ Tchakim.

## 📞 التواصل

للأسئلة والاستفسارات، يمكنك التواصل عبر:
- صفحة الدعم داخل التطبيق
- البريد الإلكتروني: support@tchakim.com

---

</div>

# Tchakim - E-Commerce Marketplace 📱

## Overview

Tchakim is a comprehensive e-commerce marketplace application that allows users to buy and sell products easily and securely. Built with Expo and React Native, it runs on iOS, Android, and Web platforms.

## ✨ Key Features

### For Users
- 🛍️ **Browse Products**: Explore products by categories and locations
- 🔍 **Advanced Search**: Smart search for products by title, description, and location
- 📸 **Product Listings**: Upload products with multiple images (up to 15 for premium)
- 💬 **Chat System**: Direct communication between sellers and buyers
- ❤️ **Favorites**: Save favorite products for later
- 👤 **User Profile**: Manage personal account and products
- 🔔 **Notifications**: Real-time alerts for messages and new offers
- 🌍 **Location**: Select city and neighborhood for nearby products

### Subscription Plans

| Plan | Price | Products | Images | Additional Features |
|------|-------|----------|--------|-------------------|
| **Free** | $0 | 3 products | 5 images/product | - |
| **Basic** | $29.99/mo | 6 products | 10 images/product | Priority support, Analytics |
| **Premium** | $99.99/mo | 6 products | 15 images/product | All Basic features + Featured products |

## 🛠️ Tech Stack

### Frontend
- **React Native** (0.81.4)
- **Expo** (54.0.7)
- **Expo Router** (6.0.5)
- **TypeScript** (5.9.2)
- **NativeWind** (4.1.23) - TailwindCSS for React Native
- **Zustand** (5.0.5) - State management
- **React Query** (5.81.2) - Data fetching and caching

### Backend & Services
- **Supabase** (2.50.0) - Database and Authentication
- **AWS SDK** (2.1692.0) - Cloud storage services
- **Axios** (1.10.0) - HTTP requests

### UI Components
- **Lucide React Native** - Icons
- **React Native Reanimated** - Animations
- **React Native Gesture Handler** - Touch handling
- **React Native Modal** - Modals
- **React Native Skeleton Placeholder** - Loading states

### Media & Files
- **Expo Image Picker** - Image/video selection
- **Expo Image Manipulator** - Image editing
- **Expo AV / Audio** - Audio/video recording
- **Expo File System** - File management

## 📋 Prerequisites

- **Node.js** >= 18.x
- **npm** or **yarn** or **pnpm**
- **Expo CLI** (installed automatically)
- **iOS Simulator** (for iOS development - macOS only)
- **Android Studio** (for Android development)
- **Expo Go** (optional - for quick testing)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/qwe2qwee/TchhakimV5.git
cd TchhakimV5
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# AWS Configuration (optional)
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=your_aws_region

# Other Configurations
EXPO_PUBLIC_API_URL=your_api_url
```

### 4. Run the Application

```bash
# Start on all platforms
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on Web
npm run web
```

## 📁 Project Structure

```
TchhakimV5/
├── app/                          # App screens (Expo Router)
│   ├── (auth)/                  # Authentication screens
│   ├── (tabs)/                  # Bottom tab navigation screens
│   ├── screens/                 # Additional screens
│   ├── _layout.tsx              # Root layout
│   └── modal.tsx                # Modal screens
├── components/                   # Reusable components
├── constants/                    # Constants and configurations
├── hooks/                        # Custom React hooks
├── lib/                          # Libraries and helpers
├── stores/                       # Zustand stores
├── types/                        # TypeScript types
├── utils/                        # Utility functions
├── assets/                       # Images and resources
├── supaDb/                       # Database files
├── app.json                      # Expo configuration
├── tailwind.config.js           # TailwindCSS configuration
└── package.json                  # Dependencies
```

## 🗄️ Database

The app uses **Supabase** as PostgreSQL database with the following tables:

- `users` - User data
- `products` - Product listings
- `categories` - Product categories
- `subscriptions` - User subscriptions
- `subscription_plans` - Subscription plans
- `messages` - Chat messages
- `favorites` - Favorite products

For more details, see the database documentation files.

## 🔐 Required Permissions

### Android
- Camera (photo capture)
- Microphone (audio recording)
- File access (read/write)
- Location
- Internet

### iOS
- Camera (photo capture)
- Photo Library (image selection)
- Microphone (audio recording)
- Location

## 🛠️ Available Scripts

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on Web
npm run web

# Lint code
npm run lint

# Reset project
npm run reset-project
```

## 📦 Build & Deploy

The app is configured for deployment using **Expo Application Services (EAS)**:

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Build for production
eas build --platform all

# Publish OTA update
eas update
```

Build configuration is in `eas.json`.

## 🌍 Language Support

Currently supported languages:
- Arabic (default)
- English

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the project
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is private and owned by Tchakim.

## 📞 Contact

For questions and inquiries:
- Support page in the app
- Email: support@tchakim.com

---

**Made with ❤️ by Tchakim Team**
