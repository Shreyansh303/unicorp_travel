/** A link in the header, menu or footer. */
export interface NavLink {
  label: string;
  href: string;
}

export interface Crumb {
  label: string;
  /** Omit for the current page (the last crumb). */
  href?: string;
}
