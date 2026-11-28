import React from 'react';
import { AlertCircle } from 'lucide-react';

export default function Modals({
  showBtModal,
  setShowBtModal,
  showFailModal,
  setShowFailModal,
  showDisconnectModal,
  setShowDisconnectModal,
  onConfirmPairing,
  onConfirmDisconnect,
}) {
  return (
    <>
      {/* OS Pairing Modal */}
      {showBtModal && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/90 dark:bg-gray-800/90 rounded-2xl p-4 w-full max-w-[260px] text-center shadow-2xl border border-gray-200 dark:border-gray-700">
            <h3 className="font-bold text-sm mb-1 text-gray-800 dark:text-white">Bluetooth Devices</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Select a device to connect</p>
            <button 
              onClick={onConfirmPairing}
              className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium text-xs rounded-xl shadow transition"
            >
              Interactive Dog Mat
            </button>
            <button 
              onClick={() => setShowBtModal(false)}
              className="w-full mt-2 py-1.5 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Pairing Failed Alert */}
      {showFailModal && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 w-full max-w-[260px] text-center shadow-2xl">
            <div className="text-red-500 flex justify-center mb-2">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-sm text-gray-800 dark:text-white mb-1">Pairing Failed</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Pairing failed. Please try again.</p>
            <button 
              onClick={() => setShowFailModal(false)}
              className="w-full py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white font-bold text-xs rounded-xl hover:bg-gray-300"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* Disconnect Confirmation Modal */}
      {showDisconnectModal && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 w-full max-w-[260px] text-center shadow-2xl">
            <h3 className="font-bold text-sm text-gray-800 dark:text-white mb-2">Disconnect Bluetooth?</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Are you sure you want to terminate the connection?</p>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowDisconnectModal(false)}
                className="flex-1 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button 
                onClick={onConfirmDisconnect}
                className="flex-1 py-2 bg-red-500 text-white font-bold text-xs rounded-xl"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}