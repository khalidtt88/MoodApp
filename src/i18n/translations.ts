import type { MoodType } from '../types/mood';

export type Language = 'ar' | 'fr' | 'en';

export const LANGUAGE_OPTIONS: {
  code: Language;
  label: string;
  shortLabel: string;
}[] = [
  { code: 'ar', label: 'العربية', shortLabel: 'العربية' },
  { code: 'fr', label: 'Français', shortLabel: 'FR' },
  { code: 'en', label: 'English', shortLabel: 'EN' },
];

export interface TranslationDict {
  nav: {
    home: string;
    friends: string;
    groups: string;
    messages: string;
    notifications: string;
    profile: string;
    primaryNavAria: string;
    bottomNavAria: string;
  };
  header: {
    light: string;
    dark: string;
    lightMode: string;
    darkMode: string;
    switchToLight: string;
    switchToDark: string;
    searchPlaceholder: string;
    searchLabel: string;
    closeSearch: string;
    openProfile: string;
  };
  footer: {
    developedBy: string;
  };
  lang: {
    label: string;
    subtitle: string;
    selectAria: string;
  };
  moods: Record<MoodType, string> & {
    all: string;
    quickFilter: string;
    filterFeed: string;
    selectRequired: string;
    requiredTag: string;
    fiveCore: string;
  };
  auth: {
    heroTitle: string;
    heroSubtitle: string;
    loginTab: string;
    signupTab: string;
    phoneOrEmail: string;
    phonePlaceholderLogin: string;
    phonePlaceholderSignup: string;
    password: string;
    passwordMin: string;
    enterPassword: string;
    createPassword: string;
    showPassword: string;
    hidePassword: string;
    loginButton: string;
    signingIn: string;
    googleContinue: string;
    uploadAvatar: string;
    changeAvatar: string;
    avatarHint: string;
    fullName: string;
    namePlaceholder: string;
    city: string;
    cityPlaceholder: string;
    createAccountBtn: string;
    creatingAccount: string;
    errMissingLogin: string;
    errMissingSignup: string;
    errBadImage: string;
    errInvalidCredential: string;
    errEmailInUse: string;
    errWeakPassword: string;
    errInvalidEmail: string;
    errOpNotAllowed: string;
    errPopupClosed: string;
    errUnauthorizedDomain: string;
    errAuthFailed: string;
  };
  feed: {
    yourStory: string;
    postSingular: string;
    postPlural: string;
    composerPlaceholder: string;
    photo: string;
    video: string;
    samplePhoto: string;
    sampleVideo: string;
    publishPost: string;
    errSelectMood: string;
    errEmptyPost: string;
    noPostsYet: string;
    shareFirstMood: string;
    noMatchingMood: string;
    noMatchingMoodHint: string;
    showAllMoods: string;
    likes: string;
    comments: string;
    shares: string;
    like: string;
    comment: string;
    share: string;
    shared: string;
    writeComment: string;
    sendComment: string;
    removeAttachment: string;
    justNow: string;
  };
  story: {
    modalTitle: string;
    placeholder: string;
    postStory: string;
    close: string;
    previous: string;
    next: string;
  };
  video: {
    playing: string;
    video: string;
    play: string;
    pause: string;
    mute: string;
    unmute: string;
  };
  friends: {
    requests: string;
    pending: string;
    noRequests: string;
    allHandled: string;
    seeAll: string;
    mutual: string;
    confirm: string;
    delete: string;
    peopleYouMayKnow: string;
    moroccoNetwork: string;
    noSuggestions: string;
    sent: string;
    addFriend: string;
    yourFriends: string;
    connected: string;
    noConnected: string;
    message: string;
    activeContacts: string;
    noActiveContacts: string;
  };
  groups: {
    title: string;
    subtitle: string;
    createBtn: string;
    discover: string;
    joinedTab: string;
    members: string;
    joinedBtn: string;
    joinBtn: string;
    modalTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    subtitleLabel: string;
    subtitlePlaceholder: string;
    categoryLabel: string;
    descLabel: string;
    descPlaceholder: string;
    createAndJoin: string;
    defaultDesc: string;
    categories: {
      community: string;
      travel: string;
      tech: string;
      humor: string;
      food: string;
      sports: string;
    };
  };
  messages: {
    title: string;
    newChat: string;
    close: string;
    chooseFriend: string;
    noFriendsYet: string;
    searchChats: string;
    noConversations: string;
    youPrefix: string;
    startConversation: string;
    selectFriendPrompt: string;
    selectFriendHint: string;
    activeNow: string;
    offline: string;
    placeholderPrefix: string;
    send: string;
    backToList: string;
  };
  notifications: {
    title: string;
    unreadUpdates: string;
    markAllRead: string;
    empty: string;
    unread: string;
  };
  profile: {
    editProfile: string;
    settings: string;
    logout: string;
    myPosts: string;
    friends: string;
    groups: string;
    appSettingsTitle: string;
    appSettingsSub: string;
    aboutDevTitle: string;
    aboutDevSub: string;
    total: string;
    noPosts: string;
    deletePost: string;
    changePhoto: string;
    removePhoto: string;
    bio: string;
    cancel: string;
    save: string;
  };
  settings: {
    backToProfile: string;
    title: string;
    subtitle: string;
    appVersion: string;
    versionText: string;
    checkUpdates: string;
    checking: string;
    latestVersion: string;
  };
  about: {
    backToSettings: string;
    creatorBadge: string;
    name: string;
    role: string;
    bio: string;
    connect: string;
    facebook: string;
    whatsapp: string;
    instagram: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  ar: {
    nav: {
      home: 'الرئيسية',
      friends: 'الأصدقاء',
      groups: 'المجموعات',
      messages: 'الرسائل',
      notifications: 'الإشعارات',
      profile: 'البروفايل',
      primaryNavAria: 'القائمة الرئيسية',
      bottomNavAria: 'قائمة التنقل السفلية',
    },
    header: {
      light: 'نهار',
      dark: 'ليل',
      lightMode: 'الوضع النهاري',
      darkMode: 'الوضع الليلي',
      switchToLight: 'التبديل للوضع النهاري',
      switchToDark: 'التبديل للوضع الليلي',
      searchPlaceholder: 'قلب على المنشورات، الناس، ولا المدن المغربية...',
      searchLabel: 'البحث في MOOD',
      closeSearch: 'إغلاق البحث',
      openProfile: 'فتح البروفايل',
    },
    footer: {
      developedBy: 'تم التطوير بواسطة خالد العطار',
    },
    lang: {
      label: 'اللغة',
      subtitle: 'خْتار لغة التطبيق (كتبدّل فالحين)',
      selectAria: 'اختيار لغة التطبيق',
    },
    moods: {
      happy: 'فرحان',
      sad: 'حزين',
      angry: 'معصب',
      laughing: 'ضاحك',
      crying: 'كيبكي',
      all: 'جميع المزاجات',
      quickFilter: 'فلتر المزاج السريع',
      filterFeed: 'فلتر المنشورات حسب المزاج',
      selectRequired: 'خْتار المزاج ديالك',
      requiredTag: '(ضروري)',
      fiveCore: 'المزاجات الخمسة الأساسية',
    },
    auth: {
      heroTitle: 'تواصل مع الناس على حساب كيفاش حاس اليوم.',
      heroSubtitle:
        'شارك لحظاتك ف كازا، مراكش، طنجة والرباط — وفلتر الصفحة ديالك فالحين على حساب: فرحان، حزين، معصب، ضاحك، ولا كيبكي.',
      loginTab: 'تسجيل الدخول',
      signupTab: 'حساب جديد',
      phoneOrEmail: 'رقم الهاتف ولا البريد الإلكتروني',
      phonePlaceholderLogin: '+212 6 12 34 56 78 أو الإيميل',
      phonePlaceholderSignup: '+212 6 XX XX XX XX أو الإيميل',
      password: 'كلمة المرور',
      passwordMin: 'كلمة المرور (6 حروف على الأقل)',
      enterPassword: 'دخل كلمة المرور',
      createPassword: 'صاوب كلمة مرور',
      showPassword: 'إظهار كلمة المرور',
      hidePassword: 'إخفاء كلمة المرور',
      loginButton: 'دخول لـ MOOD',
      signingIn: 'جاري الدخول...',
      googleContinue: 'المتابعة بـ Google',
      uploadAvatar: 'تحميل صورة البروفايل',
      changeAvatar: 'تبديل صورة البروفايل',
      avatarHint: 'صورة JPG أو PNG (اختيارية)',
      fullName: 'الاسم الكامل',
      namePlaceholder: 'مثال: خالد العطار',
      city: 'المدينة',
      cityPlaceholder: 'الدار البيضاء',
      createAccountBtn: 'إنشاء حساب MOOD',
      creatingAccount: 'جاري إنشاء الحساب...',
      errMissingLogin: 'عافاك دخل الهاتف/الإيميل وكلمة المرور.',
      errMissingSignup:
        'دخل الاسم الكامل، الهاتف أو الإيميل، وكلمة مرور فيها 6 حروف على الأقل.',
      errBadImage: 'ما قدرناش نقراو هاد الصورة.',
      errInvalidCredential:
        'رقم الهاتف/الإيميل أو كلمة المرور ماشي صحاح. عاود المحاولة ولا صاوب حساب جديد.',
      errEmailInUse: 'كاين ديجا حساب بهاد الهاتف ولا الإيميل. سجل الدخول.',
      errWeakPassword: 'خاص كلمة المرور تكون فيها 6 حروف على الأقل.',
      errInvalidEmail: 'عافاك دخل رقم هاتف صحيح ولا بريد إلكتروني صحيح.',
      errOpNotAllowed:
        'فعّل تسجيل الدخول بالبريد/كلمة المرور أو Google فـ Firebase Console.',
      errPopupClosed: 'تْسدّات نافذة الدخول بـ Google قبل ما تكمل.',
      errUnauthorizedDomain:
        'زيد هاد الدومين فـ Authorized domains داخل Firebase Console.',
      errAuthFailed: 'فشل تسجيل الدخول. عاود المحاولة.',
    },
    feed: {
      yourStory: 'قصتك',
      postSingular: 'منشور',
      postPlural: 'منشورات',
      composerPlaceholder: 'فاش كتفكر اليوم،',
      photo: 'صورة',
      video: 'فيديو',
      samplePhoto: 'صورة تجريبية',
      sampleVideo: 'فيديو تجريبي',
      publishPost: 'نشر',
      errSelectMood:
        'عافاك خْتار المزاج (فرحان، حزين، معصب، ضاحك، ولا كيبكي) قبل النشر.',
      errEmptyPost: 'كتب شي حاجة ولا زيد صورة/فيديو الأول.',
      noPostsYet: 'ما كاينينش منشورات دابا',
      shareFirstMood: 'شارك كيفاش حاس اليوم من الخانة الفوق.',
      noMatchingMood: 'ما كاين تا منشور بهاد المزاج',
      noMatchingMoodHint:
        'جرب ترجع لجميع المزاجات ولا نشر أول منشور بهاد المزاج.',
      showAllMoods: 'عرض جميع المزاجات',
      likes: 'إعجاب',
      comments: 'تعليق',
      shares: 'مشاركة',
      like: 'إعجاب',
      comment: 'تعليق',
      share: 'مشاركة',
      shared: 'تمت المشاركة!',
      writeComment: 'كتب تعليق...',
      sendComment: 'إرسال التعليق',
      removeAttachment: 'إزالة المرفق',
      justNow: 'الآن',
    },
    story: {
      modalTitle: 'شارك قصة لمدة 24 ساعة',
      placeholder: 'كتب قصة قصيرة بالدارجة، العربية، ولا الفرنسية...',
      postStory: 'نشر القصة',
      close: 'إغلاق',
      previous: 'القصة السابقة',
      next: 'القصة التالية',
    },
    video: {
      playing: 'كيخدم',
      video: 'فيديو',
      play: 'تشغيل الفيديو',
      pause: 'إيقاف الفيديو',
      mute: 'كتم الصوت',
      unmute: 'تشغيل الصوت',
    },
    friends: {
      requests: 'طلبات الصداقة',
      pending: 'معلق',
      noRequests: 'ما كاين تا طلب صداقة دابا.',
      allHandled: 'جميع الطلبات تعالجو.',
      seeAll: 'عرض الكل',
      mutual: 'مشترك',
      confirm: 'تأكيد',
      delete: 'حذف',
      peopleYouMayKnow: 'أشخاص قد تعرفهم',
      moroccoNetwork: 'شبكة المغرب',
      noSuggestions: 'ما كاينينش اقتراحات دابا.',
      sent: 'تم الإرسال',
      addFriend: 'إضافة صديق',
      yourFriends: 'الأصدقاء ديالك',
      connected: 'متصل',
      noConnected: 'باقي ما عندك أصدقاء.',
      message: 'رسالة',
      activeContacts: 'جهات الاتصال النشطة',
      noActiveContacts: 'ما كاين تا صديق متصل دابا.',
    },
    groups: {
      title: 'المجموعات والمجتمعات المغربية',
      subtitle: 'انضم لمجموعات محلية ولا صاوب مساحة جديدة للصحاب ف المغرب كامل.',
      createBtn: 'إنشاء مجموعة',
      discover: 'اكتشف المجموعات',
      joinedTab: 'المنضم لها',
      members: 'عضو',
      joinedBtn: 'منضم للمجموعة',
      joinBtn: 'انضمام للمجموعة',
      modalTitle: 'إنشاء مجموعة جديدة',
      nameLabel: 'اسم المجموعة',
      namePlaceholder: 'مثال: نادي الجري طنجة',
      subtitleLabel: 'عنوان بالعربية / الدارجة (اختياري)',
      subtitlePlaceholder: 'نادي الجري ف طنجة',
      categoryLabel: 'التصنيف',
      descLabel: 'الوصف',
      descPlaceholder: 'علاش كتهضر هاد المجموعة؟',
      createAndJoin: 'إنشاء والانضمام للمجموعة',
      defaultDesc: 'مساحة مجتمعية مغربية على MOOD.',
      categories: {
        community: 'مجتمع',
        travel: 'السفر والطبيعة',
        tech: 'التكنولوجيا',
        humor: 'الضحك',
        food: 'الطبخ والثقافة',
        sports: 'الرياضة',
      },
    },
    messages: {
      title: 'الرسائل',
      newChat: 'محادثة جديدة',
      close: 'إغلاق',
      chooseFriend: 'خْتار صديق للمراسلة',
      noFriendsYet: 'اقبل ولا ضيف أصدقاء من قائمة الأصدقاء الأول.',
      searchChats: 'قلب ف المحادثات...',
      noConversations: 'ما كاينة تا محادثة. ضغط على "محادثة جديدة" باش تراسل صديق.',
      youPrefix: 'نت:',
      startConversation: 'بدا محادثة',
      selectFriendPrompt: 'خْتار صديق باش تفتح محادثة فردية',
      selectFriendHint: 'صيفط رسالة ولا ضغط على محادثة جديدة.',
      activeNow: 'متصل دابا',
      offline: 'غير متصل',
      placeholderPrefix: 'راسل',
      send: 'إرسال',
      backToList: 'الرجوع للمحادثات',
    },
    notifications: {
      title: 'الإشعارات',
      unreadUpdates: 'إشعارات غير مقروءة',
      markAllRead: 'تحديد الكل كمقروء',
      empty: 'ما كاين تا إشعار دابا.',
      unread: 'غير مقروء',
    },
    profile: {
      editProfile: 'تعديل البروفايل',
      settings: 'الإعدادات',
      logout: 'تسجيل الخروج',
      myPosts: 'منشوراتي',
      friends: 'الأصدقاء',
      groups: 'المجموعات',
      appSettingsTitle: 'إعدادات التطبيق والتحديثات',
      appSettingsSub: 'النسخة 1.0.0 · التحقق من التحديثات',
      aboutDevTitle: 'حول المطور',
      aboutDevSub: 'خالد العطار · السيرة والروابط الاجتماعية',
      total: 'المجموع',
      noPosts: 'باقي ما نشرتي والو. سير للرئيسية وشارك المزاج ديالك!',
      deletePost: 'حذف المنشور',
      changePhoto: 'تبديل صورة البروفايل',
      removePhoto: 'حذف الصورة',
      bio: 'نبذة عنك',
      cancel: 'إلغاء',
      save: 'حفظ البروفايل',
    },
    settings: {
      backToProfile: 'الرجوع للبروفايل',
      title: 'الإعدادات',
      subtitle: 'إدارة اللغة، معلومات التطبيق، التحديثات، ومعلومات المطور.',
      appVersion: 'إصدار التطبيق',
      versionText: 'النسخة 1.0.0 - تطوير خالد العطار',
      checkUpdates: 'التحقق من التحديثات',
      checking: 'جاري التحقق...',
      latestVersion: 'راكم على آخر نسخة متوفرة',
    },
    about: {
      backToSettings: 'الرجوع للإعدادات',
      creatorBadge: 'مطور MOOD',
      name: 'خالد العطار',
      role: 'مطور ومصمم تطبيق MOOD',
      bio: 'مطور برمجيات وواجهات مغربي مهتم ببناء تجارب اجتماعية نقية وقريبة من الناس. طورت MOOD باش نعاون الأصدقاء يتواصلو من خلال المشاعر اليومية الحقيقية ف المغرب والعالم.',
      connect: 'تواصل مع خالد العطار',
      facebook: 'فيسبوك',
      whatsapp: 'واتساب',
      instagram: 'إنستغرام',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      friends: 'Amis',
      groups: 'Groupes',
      messages: 'Messages',
      notifications: 'Notifications',
      profile: 'Profil',
      primaryNavAria: 'Navigation principale',
      bottomNavAria: 'Menu de navigation inférieur',
    },
    header: {
      light: 'Clair',
      dark: 'Sombre',
      lightMode: 'Mode clair',
      darkMode: 'Mode sombre',
      switchToLight: 'Passer au mode clair',
      switchToDark: 'Passer au mode sombre',
      searchPlaceholder: 'Rechercher des publications, personnes ou villes...',
      searchLabel: 'Rechercher dans MOOD',
      closeSearch: 'Fermer la recherche',
      openProfile: 'Ouvrir le profil',
    },
    footer: {
      developedBy: 'تم التطوير بواسطة خالد العطار',
    },
    lang: {
      label: 'Langue',
      subtitle: 'Choisissez la langue de l’application (instantané)',
      selectAria: 'Choisir la langue de l’application',
    },
    moods: {
      happy: 'Heureux',
      sad: 'Triste',
      angry: 'En colère',
      laughing: 'Mort de rire',
      crying: 'En larmes',
      all: 'Toutes les humeurs',
      quickFilter: 'Filtre d’humeur rapide',
      filterFeed: 'Filtrer le fil par humeur',
      selectRequired: 'Choisissez votre humeur',
      requiredTag: '(obligatoire)',
      fiveCore: 'Cinq humeurs principales',
    },
    auth: {
      heroTitle: 'Connectez-vous selon ce que vous ressentez aujourd’hui.',
      heroSubtitle:
        'Partagez vos moments à Casablanca, Marrakech, Tanger et Rabat — et filtrez votre fil en temps réel selon votre humeur.',
      loginTab: 'Connexion',
      signupTab: 'Créer un compte',
      phoneOrEmail: 'Téléphone ou e-mail',
      phonePlaceholderLogin: '+212 6 12 34 56 78 ou e-mail',
      phonePlaceholderSignup: '+212 6 XX XX XX XX ou e-mail',
      password: 'Mot de passe',
      passwordMin: 'Mot de passe (min 6 caractères)',
      enterPassword: 'Entrez votre mot de passe',
      createPassword: 'Créez un mot de passe',
      showPassword: 'Afficher le mot de passe',
      hidePassword: 'Masquer le mot de passe',
      loginButton: 'Se connecter à MOOD',
      signingIn: 'Connexion...',
      googleContinue: 'Continuer avec Google',
      uploadAvatar: 'Ajouter une photo de profil',
      changeAvatar: 'Changer la photo de profil',
      avatarHint: 'Portrait JPG ou PNG (optionnel)',
      fullName: 'Nom complet',
      namePlaceholder: 'ex. Sara Mansouri',
      city: 'Ville',
      cityPlaceholder: 'Casablanca',
      createAccountBtn: 'Créer un compte MOOD',
      creatingAccount: 'Création du compte...',
      errMissingLogin: 'Veuillez saisir votre téléphone/e-mail et mot de passe.',
      errMissingSignup:
        'Entrez votre nom complet, téléphone ou e-mail, et un mot de passe d’au moins 6 caractères.',
      errBadImage: 'Impossible de traiter cette image.',
      errInvalidCredential:
        'Téléphone/e-mail ou mot de passe incorrect. Réessayez ou créez un compte.',
      errEmailInUse:
        'Un compte existe déjà avec ce numéro ou cet e-mail. Connectez-vous.',
      errWeakPassword:
        'Le mot de passe doit contenir au moins 6 caractères.',
      errInvalidEmail:
        'Veuillez saisir un numéro de téléphone ou un e-mail valide.',
      errOpNotAllowed:
        'Activez la connexion E-mail/Mot de passe (ou Google) dans Firebase Console.',
      errPopupClosed:
        'La fenêtre de connexion Google a été fermée avant la fin.',
      errUnauthorizedDomain:
        'Ajoutez ce domaine dans Firebase Console → Authentication → Authorized domains.',
      errAuthFailed: 'Échec de l’authentification. Veuillez réessayer.',
    },
    feed: {
      yourStory: 'Votre story',
      postSingular: 'publication',
      postPlural: 'publications',
      composerPlaceholder: 'À quoi pensez-vous,',
      photo: 'Photo',
      video: 'Vidéo',
      samplePhoto: 'Photo exemple',
      sampleVideo: 'Vidéo exemple',
      publishPost: 'Publier',
      errSelectMood:
        'Veuillez choisir une humeur (Heureux, Triste, En colère, Mort de rire ou En larmes) avant de publier.',
      errEmptyPost: 'Écrivez quelque chose ou joignez une photo/vidéo.',
      noPostsYet: 'Aucune publication pour le moment',
      shareFirstMood: 'Partagez votre humeur du jour ci-dessus.',
      noMatchingMood: 'Aucune publication pour cette humeur',
      noMatchingMoodHint:
        'Essayez toutes les humeurs ou publiez la première publication.',
      showAllMoods: 'Toutes les humeurs',
      likes: 'j’aime',
      comments: 'commentaires',
      shares: 'partages',
      like: 'J’aime',
      comment: 'Commenter',
      share: 'Partager',
      shared: 'Partagé !',
      writeComment: 'Écrire un commentaire...',
      sendComment: 'Envoyer le commentaire',
      removeAttachment: 'Supprimer la pièce jointe',
      justNow: 'À l’instant',
    },
    story: {
      modalTitle: 'Partager une story 24h',
      placeholder: 'Écrivez une courte story en darija, arabe ou français...',
      postStory: 'Publier la story',
      close: 'Fermer',
      previous: 'Story précédente',
      next: 'Story suivante',
    },
    video: {
      playing: 'LECTURE',
      video: 'VIDÉO',
      play: 'Lire la vidéo',
      pause: 'Mettre en pause',
      mute: 'Couper le son',
      unmute: 'Activer le son',
    },
    friends: {
      requests: 'Demandes d’amis',
      pending: 'en attente',
      noRequests: 'Aucune demande d’ami en attente.',
      allHandled: 'Toutes les demandes sont traitées.',
      seeAll: 'Tout voir',
      mutual: 'en commun',
      confirm: 'Confirmer',
      delete: 'Supprimer',
      peopleYouMayKnow: 'Vous connaissez peut-être',
      moroccoNetwork: 'Réseau Maroc',
      noSuggestions: 'Aucune suggestion pour le moment.',
      sent: 'Envoyée',
      addFriend: 'Ajouter',
      yourFriends: 'Vos amis',
      connected: 'connecté(s)',
      noConnected: 'Aucun ami connecté pour l’instant.',
      message: 'Message',
      activeContacts: 'Contacts actifs',
      noActiveContacts: 'Aucun contact actif pour le moment.',
    },
    groups: {
      title: 'Communautés & Groupes Marocains',
      subtitle:
        'Rejoignez des intérêts locaux ou créez un nouvel espace pour vos amis au Maroc.',
      createBtn: 'Créer un groupe',
      discover: 'Découvrir',
      joinedTab: 'Rejoints',
      members: 'membres',
      joinedBtn: 'Membre',
      joinBtn: 'Rejoindre',
      modalTitle: 'Créer un nouveau groupe',
      nameLabel: 'Nom du groupe',
      namePlaceholder: 'ex. Tangier Runners Club',
      subtitleLabel: 'Sous-titre en arabe / darija (optionnel)',
      subtitlePlaceholder: 'نادي الجري ف طنجة',
      categoryLabel: 'Catégorie',
      descLabel: 'Description',
      descPlaceholder: 'De quoi parle ce groupe ?',
      createAndJoin: 'Créer et rejoindre',
      defaultDesc: 'Espace communautaire marocain sur MOOD.',
      categories: {
        community: 'Communauté',
        travel: 'Voyage & Nature',
        tech: 'Technologie',
        humor: 'Humour',
        food: 'Cuisine & Culture',
        sports: 'Sports',
      },
    },
    messages: {
      title: 'Messages',
      newChat: 'Nouveau',
      close: 'Fermer',
      chooseFriend: 'Choisissez un ami',
      noFriendsYet: 'Acceptez ou ajoutez des amis dans l’onglet Amis d’abord.',
      searchChats: 'Rechercher des discussions...',
      noConversations:
        'Aucune conversation. Cliquez sur "Nouveau" pour écrire à un ami.',
      youPrefix: 'Vous :',
      startConversation: 'Démarrer une conversation',
      selectFriendPrompt: 'Sélectionnez un ami pour discuter',
      selectFriendHint: 'Envoyez un message ou cliquez sur Nouveau.',
      activeNow: 'En ligne',
      offline: 'Hors ligne',
      placeholderPrefix: 'Écrire à',
      send: 'Envoyer',
      backToList: 'Retour aux discussions',
    },
    notifications: {
      title: 'Notifications',
      unreadUpdates: 'non lu(s)',
      markAllRead: 'Tout marquer comme lu',
      empty: 'Aucune notification pour le moment.',
      unread: 'Non lu',
    },
    profile: {
      editProfile: 'Modifier le profil',
      settings: 'Paramètres',
      logout: 'Déconnexion',
      myPosts: 'Mes publications',
      friends: 'Amis',
      groups: 'Groupes',
      appSettingsTitle: 'Paramètres & Mises à jour',
      appSettingsSub: 'Version 1.0.0 · Vérifier les mises à jour',
      aboutDevTitle: 'À propos du développeur',
      aboutDevSub: 'Khalid Attar · Bio & réseaux sociaux',
      total: 'au total',
      noPosts:
        'Vous n’avez encore rien publié. Rendez-vous à l’accueil pour partager votre humeur !',
      deletePost: 'Supprimer la publication',
      changePhoto: 'Changer la photo de profil',
      removePhoto: 'Supprimer la photo',
      bio: 'Bio',
      cancel: 'Annuler',
      save: 'Enregistrer',
    },
    settings: {
      backToProfile: 'Retour au profil',
      title: 'Paramètres',
      subtitle: 'Gérez la langue, la version, les mises à jour et le développeur.',
      appVersion: 'Version de l’application',
      versionText: 'Version 1.0.0 - Développé par Khalid Attar',
      checkUpdates: 'Vérifier les mises à jour',
      checking: 'Vérification...',
      latestVersion: 'Vous utilisez la dernière version',
    },
    about: {
      backToSettings: 'Retour aux paramètres',
      creatorBadge: 'Créateur de MOOD',
      name: 'Khalid Attar',
      role: 'Développeur & Créateur de MOOD',
      bio: 'Développeur logiciel et créateur d’interfaces marocain passionné par les expériences sociales humaines. J’ai créé MOOD pour aider les amis à se connecter autour de leurs vraies émotions au Maroc et au-delà.',
      connect: 'Contacter Khalid Attar',
      facebook: 'Facebook',
      whatsapp: 'WhatsApp',
      instagram: 'Instagram',
    },
  },
  en: {
    nav: {
      home: 'Home',
      friends: 'Friends',
      groups: 'Groups',
      messages: 'Messages',
      notifications: 'Notifications',
      profile: 'Profile',
      primaryNavAria: 'Primary Navigation',
      bottomNavAria: 'Bottom Navigation Menu',
    },
    header: {
      light: 'Light',
      dark: 'Dark',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      switchToLight: 'Switch to light mode',
      switchToDark: 'Switch to dark mode',
      searchPlaceholder: 'Search posts, people, or Moroccan cities...',
      searchLabel: 'Search MOOD',
      closeSearch: 'Close search',
      openProfile: 'Open Profile',
    },
    footer: {
      developedBy: 'تم التطوير بواسطة خالد العطار',
    },
    lang: {
      label: 'Language',
      subtitle: 'Choose app language (switches instantly)',
      selectAria: 'Select app language',
    },
    moods: {
      happy: 'Happy',
      sad: 'Sad',
      angry: 'Angry',
      laughing: 'Laughing',
      crying: 'Crying',
      all: 'All Moods',
      quickFilter: 'Quick Mood Filter',
      filterFeed: 'Filter Feed by Mood',
      selectRequired: 'Select your Mood',
      requiredTag: '(required)',
      fiveCore: 'Five Core Feed Moods',
    },
    auth: {
      heroTitle: 'Connect through how you actually feel today.',
      heroSubtitle:
        'Share moments across Casablanca, Marrakech, Tangier, and Rabat—and filter your feed in real time by Happy, Sad, Angry, Laughing, or Crying.',
      loginTab: 'Log In',
      signupTab: 'Sign Up',
      phoneOrEmail: 'Phone Number or Email',
      phonePlaceholderLogin: '+212 6 12 34 56 78 or email',
      phonePlaceholderSignup: '+212 6 XX XX XX XX or email',
      password: 'Password',
      passwordMin: 'Password (min 6 characters)',
      enterPassword: 'Enter your password',
      createPassword: 'Create a password',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      loginButton: 'Log In to MOOD',
      signingIn: 'Signing in...',
      googleContinue: 'Continue with Google',
      uploadAvatar: 'Upload Profile Picture',
      changeAvatar: 'Change Profile Picture',
      avatarHint: 'JPG or PNG portrait (optional)',
      fullName: 'Full Name',
      namePlaceholder: 'e.g. Sara Mansouri',
      city: 'City',
      cityPlaceholder: 'Casablanca',
      createAccountBtn: 'Create MOOD Account',
      creatingAccount: 'Creating Account...',
      errMissingLogin: 'Please enter both your phone/email and password.',
      errMissingSignup:
        'Enter your full name, phone number or email, and a password of at least 6 characters.',
      errBadImage: 'Could not process that image file.',
      errInvalidCredential:
        'Phone/email or password did not match. Please try again or Sign Up.',
      errEmailInUse:
        'An account with this phone number or email already exists. Please log in.',
      errWeakPassword:
        'Password should be at least 6 characters for Firebase Authentication.',
      errInvalidEmail: 'Please enter a valid phone number or email address.',
      errOpNotAllowed:
        'Enable Email/Password (or Google) sign-in in Firebase Console → Authentication → Sign-in method.',
      errPopupClosed: 'Google sign-in popup was closed before finishing.',
      errUnauthorizedDomain:
        'Add this app domain to Firebase Console → Authentication → Settings → Authorized domains.',
      errAuthFailed: 'Authentication failed. Please try again.',
    },
    feed: {
      yourStory: 'Your Story',
      postSingular: 'post',
      postPlural: 'posts',
      composerPlaceholder: "What's on your mind,",
      photo: 'Photo',
      video: 'Video',
      samplePhoto: 'Sample Photo',
      sampleVideo: 'Sample Video',
      publishPost: 'Publish Post',
      errSelectMood:
        'Please select a Mood (Happy, Sad, Angry, Laughing, or Crying) before publishing.',
      errEmptyPost: 'Write something or attach a photo/video first.',
      noPostsYet: 'No posts yet',
      shareFirstMood: 'Share how you feel today using the composer above.',
      noMatchingMood: 'No posts match this Mood filter',
      noMatchingMoodHint:
        'Try switching back to All Moods or publish the first post with this mood.',
      showAllMoods: 'Show All Moods',
      likes: 'likes',
      comments: 'comments',
      shares: 'shares',
      like: 'Like',
      comment: 'Comment',
      share: 'Share',
      shared: 'Shared!',
      writeComment: 'Write a comment...',
      sendComment: 'Send comment',
      removeAttachment: 'Remove attachment',
      justNow: 'Just now',
    },
    story: {
      modalTitle: 'Share a 24h Story',
      placeholder: 'Write a quick story in Darija, Arabic, or English...',
      postStory: 'Post Story',
      close: 'Close',
      previous: 'Previous story',
      next: 'Next story',
    },
    video: {
      playing: 'PLAYING',
      video: 'VIDEO',
      play: 'Play video',
      pause: 'Pause video',
      mute: 'Mute video',
      unmute: 'Unmute video',
    },
    friends: {
      requests: 'Friend Requests',
      pending: 'pending',
      noRequests: 'No pending friend requests right now.',
      allHandled: 'All requests handled.',
      seeAll: 'See all',
      mutual: 'mutual',
      confirm: 'Confirm',
      delete: 'Delete',
      peopleYouMayKnow: 'People You May Know',
      moroccoNetwork: 'Morocco network',
      noSuggestions: 'No suggested users right now.',
      sent: 'Sent',
      addFriend: 'Add Friend',
      yourFriends: 'Your Friends',
      connected: 'connected',
      noConnected: 'No connected friends yet.',
      message: 'Message',
      activeContacts: 'Active Contacts',
      noActiveContacts: 'No active contacts yet.',
    },
    groups: {
      title: 'Moroccan Communities & Groups',
      subtitle:
        'Join local interests or start a new space for friends across Morocco.',
      createBtn: 'Create Group',
      discover: 'Discover Groups',
      joinedTab: 'Joined',
      members: 'members',
      joinedBtn: 'Joined Group',
      joinBtn: 'Join Group',
      modalTitle: 'Create a New Group',
      nameLabel: 'Group Name',
      namePlaceholder: 'e.g. Tangier Runners Club',
      subtitleLabel: 'Arabic / Darija Subtitle (optional)',
      subtitlePlaceholder: 'نادي الجري ف طنجة',
      categoryLabel: 'Category',
      descLabel: 'Description',
      descPlaceholder: 'What is this group about?',
      createAndJoin: 'Create & Join Group',
      defaultDesc: 'Moroccan community space on MOOD.',
      categories: {
        community: 'Community',
        travel: 'Travel & Outdoors',
        tech: 'Technology',
        humor: 'Humor',
        food: 'Food & Culture',
        sports: 'Sports',
      },
    },
    messages: {
      title: 'Messages',
      newChat: 'New Chat',
      close: 'Close',
      chooseFriend: 'Choose a friend to message',
      noFriendsYet: 'Accept or add friends in the Friends tab first.',
      searchChats: 'Search chats...',
      noConversations:
        'No matching conversations. Click "New Chat" to message a friend.',
      youPrefix: 'You:',
      startConversation: 'Start a conversation',
      selectFriendPrompt: 'Select a friend to open a 1-to-1 chat',
      selectFriendHint: 'Send a message or click New Chat to start a conversation.',
      activeNow: 'Active now',
      offline: 'Offline',
      placeholderPrefix: 'Message',
      send: 'Send',
      backToList: 'Back to chat list',
    },
    notifications: {
      title: 'Notifications',
      unreadUpdates: 'unread updates',
      markAllRead: 'Mark all read',
      empty: 'No notifications yet.',
      unread: 'Unread',
    },
    profile: {
      editProfile: 'Edit Profile',
      settings: 'Settings',
      logout: 'Log Out',
      myPosts: 'My Posts',
      friends: 'Friends',
      groups: 'Groups',
      appSettingsTitle: 'App Settings & Updates',
      appSettingsSub: 'Version 1.0.0 · Check for Updates',
      aboutDevTitle: 'About Developer',
      aboutDevSub: 'Khalid Attar · Bio & social media links',
      total: 'total',
      noPosts:
        "You haven't published any posts yet. Head to Home Feed to share your mood!",
      deletePost: 'Delete post',
      changePhoto: 'Change Profile Picture',
      removePhoto: 'Remove photo',
      bio: 'Bio',
      cancel: 'Cancel',
      save: 'Save Profile',
    },
    settings: {
      backToProfile: 'Back to Profile',
      title: 'Settings',
      subtitle: 'Manage language, app information, updates, and developer details.',
      appVersion: 'App Version',
      versionText: 'Version 1.0.0 - Developed by Khalid Attar',
      checkUpdates: 'Check for Updates',
      checking: 'Checking...',
      latestVersion: 'You are on the latest version',
    },
    about: {
      backToSettings: 'Back to Settings',
      creatorBadge: 'MOOD Creator',
      name: 'Khalid Attar',
      role: 'Developer & Creator of MOOD',
      bio: 'Moroccan software developer and UI builder focused on crafting clean, human-centered social experiences. Built MOOD to help friends connect around genuine daily emotions across Morocco and beyond.',
      connect: 'Connect with Khalid Attar',
      facebook: 'Facebook',
      whatsapp: 'WhatsApp',
      instagram: 'Instagram',
    },
  },
};
