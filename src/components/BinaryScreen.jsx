import { useState } from 'react';
import BinaryConverter from './BinaryConverter.jsx';
import BitGame from './BitGame.jsx';
import ModeSwitch from './ModeSwitch.jsx';

const MODES = [
  { id: 'convert', label: 'Converter' },
  { id: 'game', label: 'Number game' }
];

export default function BinaryScreen() {
  const [mode, setMode] = useState('convert');

  return (
    <div className="space-y-4">
      <ModeSwitch label="Binary mode" modes={MODES} value={mode} onChange={setMode} />
      {mode === 'convert' ? <BinaryConverter /> : <BitGame />}
    </div>
  );
}
