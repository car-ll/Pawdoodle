import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import MainButtons from './components/MainButtons';
import Modals from './components/Modals';
import SettingsModal from './components/SettingsModal';
import * as pico from './bluetooth';

const ALL_OFF = { treat: false, sound: false, voice: false, puzzles: false };
 

export default function App() {
  const [btState, setBtState] = useState('disconnected'); // 'disconnected' | 'pairing' | 'connected' | 'failed'
  
  
  const [showBtModal, setShowBtModal] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);

  const [activeButtons, setActiveButtons] = useState(ALL_OFF);

  const [showSettings, setShowSettings] = useState(false);
  const [treatLimit, setTreatLimit] = useState(10);
  const [treatCount, setTreatCount] = useState(0); // the Pico sends the real count
  const [theme, setTheme] = useState('light');


  
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [theme]);


 // Listen to the Pico
  useEffect(() => {
    const offMessage = pico.onMessage((data) => {
      if (data.used !== undefined) setTreatCount(data.used);
      if (!data.ok) console.warn('Pico refused:', data);
    });
    const offDisconnect = pico.onDisconnect(() => {
      setBtState('disconnected');
      setShowDisconnectModal(false);
      setActiveButtons(ALL_OFF);
    });
    return () => {
      offMessage();
      offDisconnect();
    };
  }, []);

  // Send the treat limit after connecting and whenever it changes
  useEffect(() => {
    if (btState !== 'connected') return;
    const timer = setTimeout(() => {
      pico.send(`limit:${treatLimit}`).catch(console.error);
    }, 300); // wait until the slider stops moving
    return () => clearTimeout(timer);
  }, [btState, treatLimit]);

  const handlePawClick = () => {
    if (btState === 'pairing') return;
    if (btState === 'connected') {
      setShowDisconnectModal(true);
    } else {
      setShowBtModal(true);
    }
  };

  const confirmPairing = async () => {
    setShowBtModal(false);
    setBtState('pairing');
    try {
      const selected = await pico.connect(); // opens the browser's device list
      setBtState(selected ? 'connected' : 'disconnected');
    } catch (error) {
      console.error(error);
      setBtState('failed');
      setShowFailModal(true);
    }
  };

  const confirmDisconnect = () => {
    pico.disconnect(); // onDisconnect above updates the screen
    setShowDisconnectModal(false);
  };

  const setActive = (key, value) => {
    setActiveButtons(prev => ({ ...prev, [key]: value }));
  };

  
  const isTreatDisabled = treatCount >= treatLimit;

  const toggleButton = async (key) => {
    if (key === 'puzzles') {
      setActive(key, !activeButtons.puzzles); // no device function yet
      return;
    }
    if (btState !== 'connected') {
      if (btState !== 'pairing') setShowBtModal(true);
      return;
    }
    if (key === 'treat' && (activeButtons.treat || isTreatDisabled)) return;

    const next = !activeButtons[key];
    const command = {
      treat: 'treat',
      sound: next ? 'play:1' : 'stop',
      voice: next ? 'light:1' : 'light:0',
    }[key];

    setActive(key, next);
    if (key === 'treat') setTimeout(() => setActive('treat', false), 1000);

    try {
      await pico.send(command);
    } catch (error) {
      console.error(error);
      setActive(key, !next);
    }
  };


 
  const changeTreatLimit = (value) => {
    setTreatLimit(Math.min(50, Math.max(0, Math.round(value) || 0)));
  };

  const changeTreatCount = (value) => {
    setTreatCount(value);
    if (value === 0 && btState === 'connected') {
      pico.send('reset').catch(console.error);
    }
  };


  return (
    <div className="bg-gray-100 dark:bg-gray-950 flex items-center justify-center min-h-screen p-4">
      <div className="relative w-[360px] h-[720px] bg-gray-300 dark:bg-gray-900 rounded-[40px] shadow-2xl overflow-hidden border-8 border-gray-800 flex flex-col justify-between p-6 transition-colors duration-300">
        
        <Header 
          btState={btState} 
          onPawClick={handlePawClick} 
          onOpenSettings={() => setShowSettings(true)} 
        />

        <MainButtons 
          activeButtons={activeButtons} 
          onToggle={toggleButton} 
          isTreatDisabled={isTreatDisabled} 
        />

        <div className="text-center text-xs text-gray-800 dark:text-gray-400">
          <label className="inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              checked={simFail} 
              onChange={(e) => setSimFail(e.target.checked)} 
              className="sr-only peer"
            />
            <div className="w-8 h-4 bg-gray-300 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-red-500 relative"></div>
            <span className="ml-2 font-medium">Pairing failed</span>
          </label>
        </div>

        <Modals 
          showBtModal={showBtModal}
          setShowBtModal={setShowBtModal}
          showFailModal={showFailModal}
          setShowFailModal={setShowFailModal}
          showDisconnectModal={showDisconnectModal}
          setShowDisconnectModal={setShowDisconnectModal}
          onConfirmPairing={confirmPairing}
          onConfirmDisconnect={confirmDisconnect}
        />

        <SettingsModal 
          show={showSettings}
          onClose={() => setShowSettings(false)}
          treatLimit={treatLimit}
          setTreatLimit={setTreatLimit}
          treatCount={treatCount}
          setTreatCount={setTreatCount}
          theme={theme}
          setTheme={setTheme}
        />

      </div>
    </div>


  );
}