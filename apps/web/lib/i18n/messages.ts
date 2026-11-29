/**
 * UI text in Vietnamese and English. Keys are flat; `{name}` marks a value filled in by `t`.
 * English must define every Vietnamese key (checked by the type and by messages.test.ts).
 */
export const vi = {
  "app.description":
    "Luyện viết và nói tiếng Anh: phản hồi từng câu, nhật ký lỗi và ôn tập ngắt quãng.",
  "app.skipToContent": "Bỏ qua điều hướng",
  "app.mainNav": "Chính",

  "nav.today": "Hôm nay",
  "nav.settings": "Cài đặt",

  "today.title": "Hôm nay",
  "today.intro":
    "BandUp đang được xây dựng. Sắp có: nộp bài viết, phản hồi từng câu, nhật ký lỗi và thẻ ôn tập.",
  "today.disclaimer":
    "Band do mô hình ngôn ngữ ước lượng, có sai số, không phải điểm chính thức. BandUp không liên kết với IELTS.",

  "settings.title": "Cài đặt",
  "settings.theme": "Giao diện",
  "settings.themeSystem": "Theo hệ thống",
  "settings.themeLight": "Sáng",
  "settings.themeDark": "Tối",
  "settings.language": "Ngôn ngữ",

  "settings.account": "Tài khoản",
  "settings.signedInAs": "Đang đăng nhập: {email}",
  "settings.signOut": "Đăng xuất",

  "signIn.title": "Đăng nhập",
  "signIn.intro": "Nhập email, BandUp sẽ gửi cho bạn một link để đăng nhập.",
  "signIn.email": "Email",
  "signIn.submit": "Gửi link đăng nhập",
  "signIn.sending": "Đang gửi…",
  "signIn.sent":
    "Nếu {email} được phép dùng BandUp, link đăng nhập đã được gửi tới đó. Link dùng được một lần trong {minutes} phút.",
  "signIn.invalidEmail": "Email chưa đúng, ví dụ ten@example.com.",
  "signIn.linkExpired": "Link đăng nhập đã hết hạn hoặc đã được dùng. Gửi link mới bên dưới.",
  "signIn.tooMany": "Gửi quá nhiều lần. Thử lại sau một phút.",
  "signIn.failed": "Chưa gửi được email. Thử lại sau.",

  "mail.subject": "Đăng nhập BandUp",
  "mail.intro": "Bấm nút bên dưới để đăng nhập BandUp.",
  "mail.button": "Đăng nhập",
  "mail.expiry": "Link dùng được một lần trong {minutes} phút.",
  "mail.ignore": "Nếu bạn không yêu cầu, có thể bỏ qua email này.",

  "notFound.title": "Không tìm thấy trang",
  "notFound.back": "Về trang Hôm nay",
} as const;

export type MessageKey = keyof typeof vi;
type Messages = Record<MessageKey, string>;

export const en: Messages = {
  "app.description":
    "Practise English writing and speaking: sentence-level feedback, a mistake log and spaced repetition.",
  "app.skipToContent": "Skip to content",
  "app.mainNav": "Main",

  "nav.today": "Today",
  "nav.settings": "Settings",

  "today.title": "Today",
  "today.intro":
    "BandUp is being built. Coming soon: writing submissions, sentence-level feedback, a mistake log and review cards.",
  "today.disclaimer":
    "Bands are estimated by a language model, have a margin of error and are not an official score. BandUp is not affiliated with IELTS.",

  "settings.title": "Settings",
  "settings.theme": "Theme",
  "settings.themeSystem": "System",
  "settings.themeLight": "Light",
  "settings.themeDark": "Dark",
  "settings.language": "Language",

  "settings.account": "Account",
  "settings.signedInAs": "Signed in as {email}",
  "settings.signOut": "Sign out",

  "signIn.title": "Sign in",
  "signIn.intro": "Enter your email and BandUp will send you a link to sign in.",
  "signIn.email": "Email",
  "signIn.submit": "Send sign-in link",
  "signIn.sending": "Sending…",
  "signIn.sent":
    "If {email} may use BandUp, a sign-in link is on its way there. It works once, for {minutes} minutes.",
  "signIn.invalidEmail": "This is not an email address, for example name@example.com.",
  "signIn.linkExpired": "That sign-in link has expired or was already used. Send a new one below.",
  "signIn.tooMany": "Too many attempts. Try again in a minute.",
  "signIn.failed": "The email could not be sent. Try again later.",

  "mail.subject": "Sign in to BandUp",
  "mail.intro": "Use the button below to sign in to BandUp.",
  "mail.button": "Sign in",
  "mail.expiry": "The link works once, for {minutes} minutes.",
  "mail.ignore": "If you did not ask for it, you can ignore this email.",

  "notFound.title": "Page not found",
  "notFound.back": "Back to Today",
};

export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const MESSAGES: Record<Locale, Messages> = { vi, en };

export type Translate = (key: MessageKey, params?: Record<string, string | number>) => string;

/** Replaces each `{name}` with its value; placeholders without a value stay as they are. */
export const fill = (text: string, params: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );

export function translator(locale: Locale): Translate {
  const messages = MESSAGES[locale];
  return (key, params) => (params ? fill(messages[key], params) : messages[key]);
}

export const isLocale = (value: unknown): value is Locale =>
  typeof value === "string" && (LOCALES as readonly string[]).includes(value);

/** Picks the first supported language of an Accept-Language header; Vietnamese otherwise. */
export function negotiateLocale(header: string | null | undefined): Locale {
  for (const part of (header ?? "").split(",")) {
    const tag = part.split(";")[0]?.trim().slice(0, 2).toLowerCase();
    if (isLocale(tag)) return tag;
  }
  return "vi";
}
