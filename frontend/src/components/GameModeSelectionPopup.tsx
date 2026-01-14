import React from 'react';

interface GameModeSelectionPopupProps {
  unitName: string;
  unitNumber: number;
  onSelectPreClass: () => void;
  onSelectAfterClass: () => void;
  onClose: () => void;
}

const GameModeSelectionPopup: React.FC<GameModeSelectionPopupProps> = ({
  unitName,
  unitNumber,
  onSelectPreClass,
  onSelectAfterClass,
  onClose,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#FFF8E7',
          borderRadius: 40,
          padding: '40px 60px',
          minWidth: 500,
          maxWidth: 600,
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 标题 */}
        <h2
          style={{
            color: '#754024',
            fontSize: 36,
            fontWeight: 700,
            textAlign: 'center',
            marginBottom: 16,
            fontFamily: 'Chelsea Market, system-ui, sans-serif',
          }}
        >
          Unit {unitNumber}
        </h2>
        <p
          style={{
            color: '#734D26',
            fontSize: 20,
            textAlign: 'center',
            marginBottom: 40,
            fontFamily: 'Chelsea Market, system-ui, sans-serif',
          }}
        >
          {unitName}
        </p>

        {/* 选择说明 */}
        <p
          style={{
            color: '#754024',
            fontSize: 18,
            textAlign: 'center',
            marginBottom: 32,
            fontFamily: 'Chelsea Market, system-ui, sans-serif',
          }}
        >
          Choose which game to play:
        </p>

        {/* 按钮区域 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Pre-class 按钮 */}
          <button
            onClick={onSelectPreClass}
            style={{
              backgroundColor: '#6c9747',
              color: '#ffffff',
              fontSize: 22,
              fontWeight: 600,
              padding: '20px 40px',
              border: 'none',
              borderRadius: 30,
              cursor: 'pointer',
              fontFamily: 'Chelsea Market, system-ui, sans-serif',
              boxShadow: '0 4px 0 0 #5a7d3a',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 0 0 #5a7d3a';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 0 0 #5a7d3a';
            }}
          >
            Pre-class Game
          </button>

          {/* After-class 按钮 */}
          <button
            onClick={onSelectAfterClass}
            style={{
              backgroundColor: '#93B0AD',
              color: '#ffffff',
              fontSize: 22,
              fontWeight: 600,
              padding: '20px 40px',
              border: 'none',
              borderRadius: 30,
              cursor: 'pointer',
              fontFamily: 'Chelsea Market, system-ui, sans-serif',
              boxShadow: '0 4px 0 0 #7a9693',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 0 0 #7a9693';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 0 0 #7a9693';
            }}
          >
            After-class Game
          </button>
        </div>

        {/* 取消按钮 */}
        <button
          onClick={onClose}
          style={{
            backgroundColor: 'transparent',
            color: '#754024',
            fontSize: 16,
            padding: '12px',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'Chelsea Market, system-ui, sans-serif',
            marginTop: 24,
            width: '100%',
            textDecoration: 'underline',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default GameModeSelectionPopup;
