import { REVIEWS } from '../data/reviews.js';
import SectionHead from '../components/SectionHead.jsx';

const PLACEHOLDERS = [{ placeholder: true }, { placeholder: true }, { placeholder: true }];

const initialsOf = (name) =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** What other people say about me. Edit src/data/reviews.js to add real reviews. */
export default function Reviews({ go }) {
  const items = REVIEWS.length ? REVIEWS : PLACEHOLDERS;

  return (
    <div>
      <SectionHead>What other people say about working with me.</SectionHead>
      <div className="summary">
        <span>{REVIEWS.length} reviews</span>
      </div>

      <div className="grid">
        {items.map((review, i) => {
          const stars = review.stars || 5;
          return (
            <article key={i} className={`card review${review.placeholder ? ' is-placeholder' : ''}`}>
              <div
                className="stars"
                aria-label={review.placeholder ? 'Rating placeholder' : `${stars} out of 5 stars`}
              >
                {review.placeholder ? '☆☆☆☆☆' : '★'.repeat(stars) + '☆'.repeat(5 - stars)}
              </div>
              <p className="review-quote">
                {review.placeholder
                  ? 'Add what this person said about working with you.'
                  : review.quote}
              </p>
              <div className="who">
                <span className="initials">{review.placeholder ? '?' : initialsOf(review.name)}</span>
                <span>
                  <b>{review.placeholder ? '[Reviewer name]' : review.name}</b>
                  <small>{review.placeholder ? '[Role · Company]' : review.role}</small>
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <p className="muted note">Worked with me? I would love to hear from you.</p>
      <button type="button" className="btn" onClick={() => go('contact')}>
        Write a review
      </button>
    </div>
  );
}
