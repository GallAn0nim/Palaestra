import { createRoot } from 'react-dom/client';
import '@/shared/tokens.css';
import '@/shared/global.css';
import { Gallery } from './Gallery';

const root = document.getElementById('root');

if (root !== null) {
  createRoot(root).render(<Gallery />);
}
