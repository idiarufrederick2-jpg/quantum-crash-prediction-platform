import { useEffect, useState } from 'react';

interface NotificationToastProps {
  isVisible: boolean;
  multiplier: number;
  onDismiss: () => void;
}

export function NotificationToast({ isVisible, multiplier, onDismiss }: NotificationToastProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        onDismiss();
      }, 5000);

      return () => clearTimeout(timer);
    } else {
      setShow(false);
    }
  }, [isVisible, onDismiss]);

  if (!isVisible && !show) return null;

  return (
    <div className={`fixed top-4 right-4 bg-danger rounded-lg p-4 shadow-lg transform transition-transform duration-300 z-50 ${
      show ? 'translate-x-0' : 'translate-x-full'
    }`}>
      <div className="flex items-center">
        <i className="fas fa-fire text-white text-xl mr-3"></i>
        <div>
          <div className="text-white font-bold">Big Odds Alert!</div>
          <div className="text-gray-200 text-sm">Predicted: {multiplier}x</div>
        </div>
        <button 
          className="ml-4 text-white hover:text-gray-300" 
          onClick={() => {
            setShow(false);
            onDismiss();
          }}
        >
          <i className="fas fa-times"></i>
        </button>
      </div>
    </div>
  );
}
