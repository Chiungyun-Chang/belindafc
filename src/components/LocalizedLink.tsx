import { Link, LinkProps } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { isLanguage, languagePath } from '@/i18n/locales';

interface LocalizedLinkProps extends Omit<LinkProps, 'to'> {
    to: string;
}

/**
 * A Link component that automatically prepends the current language prefix.
 * Usage: <LocalizedLink to="/about">About</LocalizedLink>
 * Result: /en/about or /tw/about depending on current language
 */
const LocalizedLink = ({ to, children, ...props }: LocalizedLinkProps) => {
    const { lang } = useLanguage();

    // If 'to' already starts with a language prefix, don't add another
    const path = to.startsWith('/') ? to : `/${to}`;
    const localizedTo = isLanguage(path.split(/[/?#]/)[1]) ? path : languagePath(lang, path);

    return (
        <Link to={localizedTo} {...props}>
            {children}
        </Link>
    );
};

export default LocalizedLink;
