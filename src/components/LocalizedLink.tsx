import { Link, LinkProps } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';

interface LocalizedLinkProps extends Omit<LinkProps, 'to'> {
    to: string;
}

/**
 * A Link component that automatically prepends the current language prefix.
 * Usage: <LocalizedLink to="/about">About</LocalizedLink>
 * Result: /en/about or /zh/about depending on current language
 */
const LocalizedLink = ({ to, children, ...props }: LocalizedLinkProps) => {
    const { lang } = useLanguage();

    // If 'to' already starts with a language prefix, don't add another
    const localizedTo = to.startsWith('/en') || to.startsWith('/zh')
        ? to
        : `/${lang}${to.startsWith('/') ? to : `/${to}`}`;

    return (
        <Link to={localizedTo} {...props}>
            {children}
        </Link>
    );
};

export default LocalizedLink;
