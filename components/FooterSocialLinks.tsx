import React from 'react';
import {
  Facebook,
  MessageCircle,
} from 'lucide-react';
import { TRANSLATIONS, WHATSAPP_NUMBER } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';

interface SocialLink {
  id: string;
  name: string;
  icon: React.ReactNode;
  url: string;
  color: string;
  bgColor: string;
}

export const FooterSocialLinks: React.FC = () => {
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];

  // Only links verified to be real: Facebook (Mohammadi Academy page,
  // facebook.com/MohammadiAcademy) and WhatsApp (+923195807382). The
  // other handles were guesses and are removed rather than shown as if
  // they were the academy's accounts.
  const socialLinks: SocialLink[] = [
    {
      id: 'facebook',
      name: t.socialMedia.facebook,
      icon: <Facebook className="w-4 h-4" />,
      url: 'https://facebook.com/MohammadiAcademy',
      color: 'hover:text-blue-400',
      bgColor: 'hover:bg-blue-400/20'
    },
    {
      id: 'whatsapp',
      name: t.socialMedia.whatsapp,
      icon: <MessageCircle className="w-4 h-4" />,
      url: `https://wa.me/${WHATSAPP_NUMBER}`,
      color: 'hover:text-green-400',
      bgColor: 'hover:bg-green-400/20'
    }
  ];

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-extrabold uppercase tracking-[0.22em] text-accent-300">{t.socialMedia.title}</h3>
      <div className="flex flex-wrap gap-2">
        {socialLinks.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            title={link.name}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 text-slate-300 ${link.color} ${link.bgColor} border border-slate-600 hover:border-slate-400`}
          >
            {link.icon}
          </a>
        ))}
      </div>
    </div>
  );
};
