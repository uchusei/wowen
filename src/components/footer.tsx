import { cacheLife } from "next/cache";
import { getSettings } from "@/sanity/lib/content";
import type { Version } from "@/sanity/lib/live";
import { Arrow } from "./arrow";
import { FooterLink } from "./footer-link";
import { SiteLink } from "./site-link";

const formatYear = new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "Europe/Stockholm" });

async function CurrentYear() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600 });
  return formatYear.format(new Date());
}

export async function Footer({ version }: { version: Version }) {
  const settings = await getSettings(version);
  return (
    <footer>
      <nav className="contact-links" aria-label="Contact links">
        {settings?.contactLinks?.map(({ _key, label, text, url }) => url && (
          <SiteLink key={_key} href={url}>
            <span>{label}</span>
            <span className="link-value">{text}<Arrow /></span>
          </SiteLink>
        ))}
      </nav>
      <div className="footer-small">
        <nav className="site-links" aria-label="More from WOWEN">
          {settings?.footerLinks?.map(({ _key, label, link }) => link?.href && <FooterLink key={_key} href={link.href}>{label}</FooterLink>)}
        </nav>
        <p className="copyright">© <CurrentYear /> WOWEN</p>
      </div>
    </footer>
  );
}
