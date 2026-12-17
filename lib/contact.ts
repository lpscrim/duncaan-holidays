/** Public contact address, used unless `contact_email` is set in SiteConfig. */
export const DEFAULT_CONTACT_EMAIL = "duncaanholidays@gmail.com";

export const getContactEmail = (config: Record<string, string>) =>
  config.contact_email || DEFAULT_CONTACT_EMAIL;
