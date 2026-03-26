// components/ui/tabs.tsx
import * as React from "react";

interface TabsProps {
  defaultValue: string;
  className?: string;
  children: React.ReactNode;
}

interface TabsContextType {
  value: string;
  onValueChange: (value: string) => void;
}

const TabsContext = React.createContext<TabsContextType | undefined>(undefined);

export const Tabs: React.FC<TabsProps> = ({ defaultValue, className = "", children }) => {
  const [value, setValue] = React.useState(defaultValue);

  return (
    <TabsContext.Provider value={{ value, onValueChange: setValue }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

export const TabsList: React.FC<{ className?: string; children: React.ReactNode }> = ({ 
  className = "", 
  children 
}) => {
  return (
    <div className={`inline-flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 p-1 ${className}`}>
      {children}
    </div>
  );
};

export const TabsTrigger: React.FC<{ 
  value: string; 
  onClick?: () => void;
  className?: string; 
  children: React.ReactNode 
}> = ({ value, onClick, className = "", children }) => {
  const context = React.useContext(TabsContext);
  const isActive = context?.value === value;

  const handleClick = () => {
    context?.onValueChange(value);
    onClick?.();
  };

  return (
    <button
      onClick={handleClick}
      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
        isActive
          ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow"
          : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
      } ${className}`}
    >
      {children}
    </button>
  );
};

export const TabsContent: React.FC<{ 
  value: string; 
  children: React.ReactNode 
}> = ({ value, children }) => {
  const context = React.useContext(TabsContext);
  
  if (context?.value !== value) return null;
  
  return <div>{children}</div>;
};