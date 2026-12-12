import React from 'react';
import { ChannelButtons } from './ChannelLinks';

/**
 * FooterSocialLinks — "Follow Quran The Ultimate Truth" channel pills
 * in the shared footer (YouTube, Facebook, Instagram, TikTok).
 * URLs live in ChannelLinks.tsx. WhatsApp keeps its own pill in
 * PublicFooter, so it is not repeated here.
 */
export const FooterSocialLinks: React.FC = () => (
  <ChannelButtons variant="dark" />
);
