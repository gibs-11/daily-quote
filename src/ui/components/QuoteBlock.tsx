import type { ReactNode } from 'react';

import { formatAttribution } from '../../domain/formatting';
import { formatDisplayDate, type LocalDate } from '../../domain/localDate';
import type { Quote } from '../../domain/quote';

/** The centred layout of a quote: opening mark and text, with room above and below. */
export function QuoteFrame({
  text,
  above,
  children,
}: {
  text: string;
  above?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="quote-area">
      <div className="quote-block">
        {above}
        <div className="quote-mark" aria-hidden="true">
          “
        </div>
        <blockquote>{text}</blockquote>
        {children}
      </div>
    </div>
  );
}

export function QuoteBlock({
  quote,
  readBefore,
  children,
}: {
  quote: Quote;
  readBefore?: LocalDate | null;
  children?: ReactNode;
}) {
  return (
    <QuoteFrame
      text={quote.text}
      above={
        readBefore && <p className="read-before">READ BEFORE · {formatDisplayDate(readBefore)}</p>
      }
    >
      <div className="rule" />
      <p className="attribution">{formatAttribution(quote)}</p>
      {children}
    </QuoteFrame>
  );
}
