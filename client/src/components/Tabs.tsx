import React from 'react';

export interface TabItem {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
}

const Tabs: React.FC<TabsProps> = ({ tabs, activeId, onChange }) => {
  return (
    <div className="tg-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={
            'tg-tab ' + (tab.id === activeId ? 'tg-tab--active' : '')
          }
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default Tabs;
