import type { Language } from '../types'

/** UI chrome / empty states only — business copy comes from Supabase. */
export interface Dictionary {
  nav: {
    home: string
    facilities: string
    services: string
    gallery: string
    contact: string
    cta: string
    openMenu: string
    closeMenu: string
    menuLabel: string
  }
  homeCta: {
    ctaPrimary: string
    ctaSecondary: string
  }
  home: {
    highlightsEyebrow: string
    highlightsTitle: string
    facilitiesBlurb: string
    servicesBlurb: string
    itemsLabel: string
  }
  about: {
    eyebrow: string
    title: string
  }
  amenities: {
    eyebrow: string
    title: string
    description: string
  }
  services: {
    eyebrow: string
    title: string
  }
  gallery: {
    eyebrow: string
    title: string
    all: string
    prev: string
    next: string
  }
  contact: {
    eyebrow: string
    title: string
    formTitle: string
    formName: string
    formEmail: string
    formPhone: string
    formSubject: string
    formMessage: string
    formSubmit: string
    formSubmitting: string
    formSuccess: string
    formError: string
    address: string
    phone: string
    email: string
    management: string
    mapTitle: string
    openMaps: string
    call: string
    errors: {
      name: string
      emailRequired: string
      emailInvalid: string
      message: string
    }
  }
  footer: {
    rights: string
  }
  empty: {
    awaiting: string
    noItems: string
    noServices: string
    noAmenities: string
    noGallery: string
    noContacts: string
    noMap: string
  }
  a11y: {
    toggleTheme: string
    toggleLanguage: string
    lightMode: string
    darkMode: string
    brandHome: string
  }
}

export const translations: Record<Language, Dictionary> = {
  ar: {
    nav: {
      home: 'الرئيسية',
      facilities: 'المرافق الترفيهية',
      services: 'الخدمات',
      gallery: 'معرض الصور',
      contact: 'التواصل',
      cta: 'تواصل معنا',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
      menuLabel: 'القائمة',
    },
    homeCta: {
      ctaPrimary: 'استكشف المرافق',
      ctaSecondary: 'تواصل معنا',
    },
    home: {
      highlightsEyebrow: 'اكتشف المزيد',
      highlightsTitle: 'المرافق والخدمات في لمحة',
      facilitiesBlurb: 'استعرض المرافق الترفيهية والرياضية المتوفرة في المجمع.',
      servicesBlurb: 'تعرّف على الخدمات المتاحة لراحتكم وضيافتكم.',
      itemsLabel: 'عنصر',
    },
    about: {
      eyebrow: 'المجمع السكني',
      title: 'وصف المرافق والخدمات',
    },
    amenities: {
      eyebrow: 'المرافق الترفيهية',
      title: 'المرافق الترفيهية',
      description:
        'مجموعة متكاملة من المرافق التي تخدم الراحة والضيافة والحياة اليومية في Garden City LLC.',
    },
    services: {
      eyebrow: 'الخدمات',
      title: 'الخدمات المتوفرة',
    },
    gallery: {
      eyebrow: 'معرض الصور',
      title: 'معرض الصور',
      all: 'الكل',
      prev: 'الصورة السابقة',
      next: 'الصورة التالية',
    },
    contact: {
      eyebrow: 'التواصل',
      title: 'تواصل معنا',
      formTitle: 'أرسل رسالة',
      formName: 'الاسم الكامل',
      formEmail: 'البريد الإلكتروني',
      formPhone: 'رقم الهاتف',
      formSubject: 'الموضوع',
      formMessage: 'الرسالة',
      formSubmit: 'إرسال',
      formSubmitting: 'جاري الإرسال...',
      formSuccess: 'تم إرسال رسالتك بنجاح.',
      formError: 'تعذر الإرسال. حاول مرة أخرى.',
      address: 'العنوان',
      phone: 'الهاتف',
      email: 'البريد',
      management: 'الإدارة المباشرة',
      mapTitle: 'موقعنا',
      openMaps: 'افتح الخريطة',
      call: 'اتصال',
      errors: {
        name: 'يرجى إدخال الاسم',
        emailRequired: 'البريد مطلوب',
        emailInvalid: 'صيغة البريد غير صحيحة',
        message: 'الرسالة قصيرة جداً',
      },
    },
    footer: {
      rights: 'جميع الحقوق محفوظة.',
    },
    empty: {
      awaiting: 'بانتظار المحتوى من لوحة التحكم',
      noItems: 'لا توجد عناصر مضافة حالياً',
      noServices: 'لا توجد عناصر مضافة حالياً',
      noAmenities: 'لا توجد عناصر مضافة حالياً',
      noGallery: 'لا توجد عناصر مضافة حالياً',
      noContacts: 'لا توجد عناصر مضافة حالياً',
      noMap: 'الخريطة ستظهر عند إضافة الرابط',
    },
    a11y: {
      toggleTheme: 'تبديل المظهر',
      toggleLanguage: 'تبديل اللغة',
      lightMode: 'الوضع الفاتح',
      darkMode: 'الوضع الداكن',
      brandHome: 'الصفحة الرئيسية',
    },
  },
  en: {
    nav: {
      home: 'Home',
      facilities: 'Recreational Facilities',
      services: 'Services',
      gallery: 'Photo Gallery',
      contact: 'Contact',
      cta: 'Contact Us',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      menuLabel: 'Menu',
    },
    homeCta: {
      ctaPrimary: 'Explore Facilities',
      ctaSecondary: 'Contact Us',
    },
    home: {
      highlightsEyebrow: 'Discover more',
      highlightsTitle: 'Facilities & services at a glance',
      facilitiesBlurb: 'Browse recreational and sports facilities across the complex.',
      servicesBlurb: 'Explore hospitality and support services available on site.',
      itemsLabel: 'items',
    },
    about: {
      eyebrow: 'Residential Complex',
      title: 'Facilities & Services Overview',
    },
    amenities: {
      eyebrow: 'Recreational Facilities',
      title: 'Recreational Facilities',
      description:
        'A complete set of amenities supporting comfort, hospitality, and daily living at Garden City LLC.',
    },
    services: {
      eyebrow: 'Services',
      title: 'Available Services',
    },
    gallery: {
      eyebrow: 'Gallery',
      title: 'Photo Gallery',
      all: 'All',
      prev: 'Previous photo',
      next: 'Next photo',
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Get in touch',
      formTitle: 'Send a message',
      formName: 'Full name',
      formEmail: 'Email',
      formPhone: 'Phone',
      formSubject: 'Subject',
      formMessage: 'Message',
      formSubmit: 'Send',
      formSubmitting: 'Sending...',
      formSuccess: 'Your message was sent successfully.',
      formError: 'Could not send. Please try again.',
      address: 'Address',
      phone: 'Phone',
      email: 'Email',
      management: 'Direct Management',
      mapTitle: 'Our Location',
      openMaps: 'Open map',
      call: 'Call',
      errors: {
        name: 'Please enter your name',
        emailRequired: 'Email is required',
        emailInvalid: 'Invalid email format',
        message: 'Message is too short',
      },
    },
    footer: {
      rights: 'All rights reserved.',
    },
    empty: {
      awaiting: 'Awaiting content from Dashboard',
      noItems: 'No items added yet',
      noServices: 'No items added yet',
      noAmenities: 'No items added yet',
      noGallery: 'No items added yet',
      noContacts: 'No items added yet',
      noMap: 'Map appears once a link is added',
    },
    a11y: {
      toggleTheme: 'Toggle theme',
      toggleLanguage: 'Toggle language',
      lightMode: 'Light mode',
      darkMode: 'Dark mode',
      brandHome: 'Home',
    },
  },
}
