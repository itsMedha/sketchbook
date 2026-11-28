import { Stage } from './components/Stage/Stage';
import { book } from './content/book';

export default function App() {
  return <Stage aria-label={`${book.title}, ${book.volume}`} />;
}
