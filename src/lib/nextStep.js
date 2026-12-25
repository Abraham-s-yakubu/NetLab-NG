/**
 * The one thing to suggest next, from what is saved. Pure: pass the time in.
 */
import { LESSONS, lessonNumber, nextLesson } from './lessons.js';
import { describeStep } from './lessonPlace.js';
import { dueCards } from './leitner.js';
import { summarise } from './results.js';
import { STORIES } from './stories.js';

export function nextStep({ done, places, deck, stories, results }, now) {
  const halfway = LESSONS.find((lesson) => places[lesson.id]);
  if (halfway) {
    return {
      title: `Finish “${halfway.title}”`,
      why: `You stopped at ${describeStep(halfway, places[halfway.id].step)}.`,
      button: 'Continue',
      page: 'lessons',
      item: { lesson: halfway.id }
    };
  }

  const due = dueCards(deck, now).length;
  if (due) {
    return {
      title: 'Review missed questions',
      why: `${due} ${due === 1 ? 'is' : 'are'} due now. Reviewing on time helps them stick.`,
      button: 'Start review',
      page: 'review'
    };
  }

  const lesson = nextLesson(done);
  if (lesson) {
    return {
      title: `Lesson ${lessonNumber(lesson.id)}: ${lesson.title}`,
      why: done.length ? 'The next one on the path.' : 'Start at the beginning.',
      button: 'Start lesson',
      page: 'lessons',
      item: { lesson: lesson.id }
    };
  }

  const [weakest] = summarise(results)
    .filter((topic) => topic.status === 'weak')
    .sort((a, b) => a.right / a.total - b.right / b.total);
  if (weakest) {
    return {
      title: `Practise: ${weakest.label}`,
      why: `You got ${weakest.right} of your last ${weakest.total} right first time.`,
      button: 'Practise',
      page: weakest.page,
      item: weakest.item
    };
  }

  const story = STORIES.find((item) => !stories.includes(item.id));
  if (story) {
    return {
      title: `Fix a problem: ${story.title}`,
      why: story.problem,
      button: 'Investigate',
      page: 'fix',
      item: { story: story.id }
    };
  }

  return {
    title: 'Keep your skills fresh',
    why: 'You have finished every lesson and solved every problem.',
    button: 'Take a quiz',
    page: 'questions'
  };
}
