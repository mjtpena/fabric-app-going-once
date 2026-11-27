import { BookOpen, Frame, Gavel, Hand, Info, Receipt, ScrollText } from 'lucide-react';
import { mountApp } from '@x10/shared/runtime';

import { App } from './App';
import { config } from './app.config';
import './index.css';

const ICONS = [
  <Frame key="salon" className="h-4 w-4" />,
  <Hand key="paddle" className="h-4 w-4" />,
  <BookOpen key="catalogue" className="h-4 w-4" />,
  <ScrollText key="book" className="h-4 w-4" />,
  <Gavel key="hammer" className="h-4 w-4" />,
  <Receipt key="receipts" className="h-4 w-4" />,
  <Info key="about" className="h-4 w-4" />,
];

const nav = config.nav.map((item, i) => ({
  ...item,
  icon: ICONS[i],
}));

mountApp({ ...config, nav }, <App />);
