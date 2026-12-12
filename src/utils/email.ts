/**
 * Builds a Gmail compose URL so clicking Email opens Gmail (web or mobile app)
 * instead of triggering OS-default Outlook mailto handlers.
 */
export const buildGmailComposeUrl = ({
  to = '',
  subject = '',
  body = '',
}: {
  to?: string;
  subject?: string;
  body?: string;
}): string => {
  const params = new URLSearchParams({ view: 'cm', fs: '1' });
  if (to) params.set('to', to);
  if (subject) params.set('su', subject);
  if (body) params.set('body', body);
  return `https://mail.google.com/mail/?${params.toString()}`;
};
