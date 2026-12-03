import type { Language } from '../types'

/** UI chrome / empty states only — business copy comes from Supabase. */
export interface Dictionary {
  nav: {
    home: string
    about: string
    accommodation: string
    facilities: string
    services: string
    dining: string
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
    itemsLabel: string
  }
  about: {
    eyebrow: string
    title: string
    vision: string
    mission: string
  }
  accommodation: {
    eyebrow: string
    title: string
    capacity: string
  }
  amenities: {
    eyebrow: string
    title: string
  }
  services: {
    eyebrow: string
    title: string
  }
  dining: {
    eyebrow: string
    title: string
    hours: string
  }
  gallery: {
    eyebrow: string
    title: string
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
      about: 'من نحن',
      accommodation: 'الإقامة',
      facilities: 'المرافق والترفيه',
      services: 'خدماتنا',
      dining: 'المطاعم',
      gallery: 'معرض الصور',
      contact: 'تواصل معنا',
      cta: 'تواصل معنا',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
      menuLabel: 'القائمة',
    },
    homeCta: {
      ctaPrimary: 'تعرّف علينا',
      ctaSecondary: 'تواصل معنا',
    },
    home: {
      highlightsEyebrow: 'اكتشف المزيد',
      highlightsTitle: 'استكشف أقسام الموقع',
      itemsLabel: 'عنصر',
    },
    about: {
      eyebrow: 'من نحن',
      title: 'عن Garden City LLC.',
      vision: 'الرؤية',
      mission: 'الرسالة',
    },
    accommodation: {
      eyebrow: 'الإقامة',
      title: 'خيارات الإقامة',
      capacity: 'السعة',
    },
    amenities: {
      eyebrow: 'المرافق',
      title: 'المرافق والترفيه',
    },
    services: {
      eyebrow: 'الخدمات',
      title: 'خدماتنا',
    },
    dining: {
      eyebrow: 'المطاعم',
      title: 'المطاعم والضيافة',
      hours: 'ساعات العمل',
    },
    gallery: {
      eyebrow: 'معرض الصور',
      title: 'معرض الصور',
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
      about: 'About Us',
      accommodation: 'Accommodation',
      facilities: 'Facilities & Amenities',
      services: 'Our Services',
      dining: 'Dining',
      gallery: 'Gallery',
      contact: 'Contact Us',
      cta: 'Contact Us',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      menuLabel: 'Menu',
    },
    homeCta: {
      ctaPrimary: 'About Us',
      ctaSecondary: 'Contact Us',
    },
    home: {
      highlightsEyebrow: 'Discover more',
      highlightsTitle: 'Explore our sections',
      itemsLabel: 'items',
    },
    about: {
      eyebrow: 'About Us',
      title: 'About Garden City LLC.',
      vision: 'Vision',
      mission: 'Mission',
    },
    accommodation: {
      eyebrow: 'Accommodation',
      title: 'Stay with us',
      capacity: 'Capacity',
    },
    amenities: {
      eyebrow: 'Facilities',
      title: 'Facilities & Amenities',
    },
    services: {
      eyebrow: 'Services',
      title: 'Our Services',
    },
    dining: {
      eyebrow: 'Dining',
      title: 'Dining & Hospitality',
      hours: 'Hours',
    },
    gallery: {
      eyebrow: 'Gallery',
      title: 'Photo Gallery',
      prev: 'Previous photo',
      next: 'Next photo',
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Contact Us',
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
