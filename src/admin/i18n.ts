import type { Language } from '../types'

export interface AdminDictionary {
  brand: string
  loginTitle: string
  loginSubtitle: string
  username: string
  password: string
  signIn: string
  signingIn: string
  logout: string
  dashboard: string
  tabs: {
    site: string
    services: string
    gallery: string
    contact: string
  }
  save: string
  saving: string
  saved: string
  error: string
  loading: string
  upload: string
  uploading: string
  uploadDropHint: string
  uploadDropSubhint: string
  galleryCountLabel: string
  remove: string
  add: string
  edit: string
  delete: string
  cancel: string
  confirmDelete: string
  reorderUp: string
  reorderDown: string
  markRead: string
  markUnread: string
  noMessages: string
  noGallery: string
  heroPreview: string
  heroImage: string
  logoPreview: string
  logoImage: string
  bilingualHint: string
  categoryLabel: string
  categoryRecreation: string
  categoryService: string
  categoryAmenity: string
  activeLabel: string
  inactiveLabel: string
  seedAmenities: string
}

const ar: AdminDictionary = {
  brand: 'Garden City LLC.',
  loginTitle: 'دخول لوحة التحكم',
  loginSubtitle: 'إدارة محتوى الموقع والوسائط',
  username: 'اسم المستخدم',
  password: 'كلمة المرور',
  signIn: 'تسجيل الدخول',
  signingIn: 'جارٍ الدخول...',
  logout: 'تسجيل الخروج',
  dashboard: 'لوحة التحكم',
  tabs: {
    site: 'تعريف الموقع والخلفيات',
    services: 'المرافق والخدمات',
    gallery: 'معرض الصور',
    contact: 'وسائل التواصل والرسائل',
  },
  save: 'حفظ التغييرات',
  saving: 'جارٍ الحفظ...',
  saved: 'تم الحفظ بنجاح',
  error: 'حدث خطأ، حاول مرة أخرى',
  loading: 'جارٍ التحميل...',
  upload: 'رفع صورة',
  uploading: 'جارٍ الرفع...',
  uploadDropHint: 'اضغط لاختيار الصور أو أفلت الملفات هنا',
  uploadDropSubhint: 'يدعم اختيار عدة صور دفعة واحدة',
  galleryCountLabel: 'صور المعرض',
  remove: 'إزالة',
  add: 'إضافة',
  edit: 'تعديل',
  delete: 'حذف',
  cancel: 'إلغاء',
  confirmDelete: 'هل أنت متأكد من الحذف؟',
  reorderUp: 'أعلى',
  reorderDown: 'أسفل',
  markRead: 'تعيين كمقروء',
  markUnread: 'تعيين كغير مقروء',
  noMessages: 'لا توجد رسائل حالياً',
  noGallery: 'لا توجد صور في المعرض',
  heroPreview: 'معاينة خلفية الهيرو',
  heroImage: 'صورة خلفية الهيرو',
  logoPreview: 'معاينة الشعار',
  logoImage: 'شعار الموقع (Navbar / Footer / Favicon)',
  bilingualHint: 'عربي / English',
  categoryLabel: 'التصنيف',
  categoryRecreation: 'مرافق ترفيهية ورياضية',
  categoryService: 'خدمات',
  categoryAmenity: 'مرافق وخدمات (Amenities)',
  activeLabel: 'ظاهر في الموقع',
  inactiveLabel: 'مخفي',
  seedAmenities: 'مزامنة قائمة المرافق',
}

const en: AdminDictionary = {
  brand: 'Garden City LLC.',
  loginTitle: 'Admin Sign In',
  loginSubtitle: 'Manage website content and media',
  username: 'Username',
  password: 'Password',
  signIn: 'Sign In',
  signingIn: 'Signing in...',
  logout: 'Logout',
  dashboard: 'Admin Dashboard',
  tabs: {
    site: 'Site Settings & Hero',
    services: 'Facilities & Services',
    gallery: 'Image Gallery',
    contact: 'Contact & Messages',
  },
  save: 'Save Changes',
  saving: 'Saving...',
  saved: 'Saved successfully',
  error: 'Something went wrong. Try again.',
  loading: 'Loading...',
  upload: 'Upload Image',
  uploading: 'Uploading...',
  uploadDropHint: 'Click to choose images or drop files here',
  uploadDropSubhint: 'Multiple images are supported',
  galleryCountLabel: 'gallery photos',
  remove: 'Remove',
  add: 'Add',
  edit: 'Edit',
  delete: 'Delete',
  cancel: 'Cancel',
  confirmDelete: 'Are you sure you want to delete this?',
  reorderUp: 'Up',
  reorderDown: 'Down',
  markRead: 'Mark as read',
  markUnread: 'Mark as unread',
  noMessages: 'No messages yet',
  noGallery: 'No gallery photos yet',
  heroPreview: 'Hero background preview',
  heroImage: 'Hero Background Image',
  logoPreview: 'Logo preview',
  logoImage: 'Site Logo (Navbar / Footer / Favicon)',
  bilingualHint: 'Arabic / English',
  categoryLabel: 'Category',
  categoryRecreation: 'Recreation & Sports',
  categoryService: 'Dedicated Service',
  categoryAmenity: 'Facilities / Amenities',
  activeLabel: 'Visible on site',
  inactiveLabel: 'Hidden',
  seedAmenities: 'Sync Amenities Catalog',
}

export function getAdminDict(language: Language): AdminDictionary {
  return language === 'ar' ? ar : en
}
